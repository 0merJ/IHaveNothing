begin;

alter table public.clothing_items
  alter column name drop not null;

alter table public.clothing_items
  drop constraint clothing_items_name_check;

alter table public.clothing_items
  add constraint clothing_items_name_check
  check (name is null or char_length(btrim(name)) between 1 and 100);

create index clothing_items_user_created_idx
  on public.clothing_items (user_id, created_at desc);
create index clothing_items_user_image_path_idx
  on public.clothing_items (user_id, image_path);

drop policy "Users can upload their wardrobe images" on storage.objects;
drop policy "Users can update their wardrobe images" on storage.objects;
drop policy "Users can delete their wardrobe images" on storage.objects;

create table public.wardrobe_storage_cleanup_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  object_path text not null,
  created_at timestamptz not null default pg_catalog.now(),
  constraint wardrobe_storage_cleanup_jobs_owner_path_check
    check (
      split_part(object_path, '/', 1) = user_id::text
      and array_length(string_to_array(object_path, '/'), 1) >= 2
      and object_path !~ '(^/|//|(^|/)\.\.?(/|$))'
    ),
  constraint wardrobe_storage_cleanup_jobs_user_path_key
    unique (user_id, object_path)
);

create index wardrobe_storage_cleanup_jobs_user_created_idx
  on public.wardrobe_storage_cleanup_jobs (user_id, created_at);

alter table public.wardrobe_storage_cleanup_jobs enable row level security;
revoke all on public.wardrobe_storage_cleanup_jobs from public, anon, authenticated;
grant select, insert, update, delete
  on public.wardrobe_storage_cleanup_jobs to service_role;

create table public.wardrobe_upload_reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reserved_bytes bigint not null check (reserved_bytes between 1 and 10485760),
  expires_at timestamptz not null,
  created_at timestamptz not null default pg_catalog.now()
);

create index wardrobe_upload_reservations_user_expiry_idx
  on public.wardrobe_upload_reservations (user_id, expires_at);

alter table public.wardrobe_upload_reservations enable row level security;
revoke all on public.wardrobe_upload_reservations from public, anon, authenticated;
grant select, insert, update, delete
  on public.wardrobe_upload_reservations to service_role;

-- This queue intentionally survives deletion of the corresponding auth user.
create table public.account_storage_cleanup_jobs (
  user_id uuid primary key,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.account_storage_cleanup_jobs enable row level security;
revoke all on public.account_storage_cleanup_jobs from public, anon, authenticated;
grant select, insert, update, delete
  on public.account_storage_cleanup_jobs to service_role;
create index account_storage_cleanup_jobs_created_idx
  on public.account_storage_cleanup_jobs (created_at);

create function public.enqueue_wardrobe_image_cleanup(
  p_user_id uuid,
  p_object_path text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_user_id is null
    or p_object_path is null
    or pg_catalog.split_part(p_object_path, '/', 1) <> p_user_id::text
    or pg_catalog.array_length(pg_catalog.string_to_array(p_object_path, '/'), 1) < 2
    or p_object_path ~ '(^/|//|(^|/)\.\.?(/|$))'
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid wardrobe image cleanup path.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text || ':' || p_object_path, 0)
  );

  if exists (
    select 1
    from auth.users
    where id = p_user_id
  ) then
    insert into public.wardrobe_storage_cleanup_jobs (user_id, object_path)
    values (p_user_id, p_object_path)
    on conflict (user_id, object_path) do nothing;
  else
    insert into public.account_storage_cleanup_jobs (user_id)
    values (p_user_id)
    on conflict (user_id) do nothing;
  end if;
end;
$$;

create function public.reserve_wardrobe_upload(
  p_user_id uuid,
  p_reserved_bytes bigint,
  p_quota_bytes bigint
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actual_bytes bigint;
  v_reserved_bytes bigint;
  v_reservation_id uuid;
begin
  if p_user_id is null
    or p_reserved_bytes is null
    or p_quota_bytes is null
    or p_reserved_bytes < 1
    or p_reserved_bytes > 10485760
    or p_quota_bytes < p_reserved_bytes
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid wardrobe upload reservation.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text, 0)
  );

  if exists (
    select 1
    from public.account_deletion_locks
    where user_id = p_user_id
  ) then
    raise exception using
      errcode = '55000',
      message = 'WARDROBE_ACCOUNT_DELETION_IN_PROGRESS';
  end if;

  delete from public.wardrobe_upload_reservations
  where user_id = p_user_id
    and expires_at <= pg_catalog.now();

  select coalesce(
    sum(coalesce(nullif(object.metadata ->> 'size', '')::bigint, 0)),
    0
  )
  into v_actual_bytes
  from storage.objects as object
  where object.bucket_id = 'wardrobe-images'
    and (storage.foldername(object.name))[1] = p_user_id::text;

  select coalesce(sum(reservation.reserved_bytes), 0)
  into v_reserved_bytes
  from public.wardrobe_upload_reservations as reservation
  where reservation.user_id = p_user_id
    and reservation.expires_at > pg_catalog.now();

  if v_actual_bytes + v_reserved_bytes + p_reserved_bytes > p_quota_bytes then
    raise exception using
      errcode = 'P0001',
      message = 'WARDROBE_STORAGE_QUOTA_EXCEEDED';
  end if;

  insert into public.wardrobe_upload_reservations (
    user_id,
    reserved_bytes,
    expires_at
  )
  values (
    p_user_id,
    p_reserved_bytes,
    pg_catalog.now() + interval '1 hour'
  )
  returning id into v_reservation_id;

  return v_reservation_id;
end;
$$;

create function public.release_wardrobe_upload(
  p_user_id uuid,
  p_reservation_id uuid
)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.wardrobe_upload_reservations
  where user_id = p_user_id
    and id = p_reservation_id;
$$;

create function public.begin_account_deletion(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_user_id is null then
    raise exception using
      errcode = '22023',
      message = 'A user ID is required.';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text, 0)
  );

  if exists (
    select 1
    from public.wardrobe_upload_reservations
    where user_id = p_user_id
      and expires_at > pg_catalog.now()
  ) then
    raise exception using
      errcode = '55P03',
      message = 'WARDROBE_UPLOADS_IN_PROGRESS';
  end if;

  insert into public.account_deletion_locks (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  insert into public.account_storage_cleanup_jobs (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;
end;
$$;

create function public.update_clothing_item_with_image(
  p_item_id uuid,
  p_name text,
  p_category text,
  p_colour text,
  p_brand text,
  p_notes text,
  p_image_path text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_old_image_path text;
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  select image_path
  into v_old_image_path
  from public.clothing_items
  where id = p_item_id
    and user_id = v_user_id
  for update;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'CLOTHING_ITEM_NOT_FOUND';
  end if;

  if p_image_path is null
    or pg_catalog.split_part(p_image_path, '/', 1) <> v_user_id::text
  then
    raise exception using
      errcode = '22023',
      message = 'WARDROBE_IMAGE_NOT_FOUND';
  end if;

  if v_old_image_path is distinct from p_image_path then
    if p_image_path < v_old_image_path then
      perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(v_user_id::text || ':' || p_image_path, 0)
      );
      perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(v_user_id::text || ':' || v_old_image_path, 0)
      );
    else
      perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(v_user_id::text || ':' || v_old_image_path, 0)
      );
      perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(v_user_id::text || ':' || p_image_path, 0)
      );
    end if;

    if exists (
      select 1
      from public.wardrobe_storage_cleanup_jobs
      where user_id = v_user_id
        and object_path = p_image_path
    ) then
      raise exception using
        errcode = '55000',
        message = 'WARDROBE_IMAGE_CLEANUP_IN_PROGRESS';
    end if;

    if exists (
      select 1
      from public.clothing_items
      where user_id = v_user_id
        and image_path = p_image_path
        and id <> p_item_id
    ) then
      raise exception using
        errcode = '23505',
        message = 'WARDROBE_IMAGE_ALREADY_IN_USE';
    end if;

    if not exists (
      select 1
      from storage.objects
      where bucket_id = 'wardrobe-images'
        and name = p_image_path
    ) then
      raise exception using
        errcode = '22023',
        message = 'WARDROBE_IMAGE_NOT_FOUND';
    end if;

    insert into public.wardrobe_storage_cleanup_jobs (user_id, object_path)
    values (v_user_id, v_old_image_path)
    on conflict (user_id, object_path) do nothing;
  end if;

  update public.clothing_items
  set
    name = p_name,
    category = p_category,
    colour = p_colour,
    brand = p_brand,
    notes = p_notes,
    image_path = p_image_path
  where id = p_item_id
    and user_id = v_user_id;

  return v_old_image_path;
end;
$$;

create function public.create_clothing_item(
  p_name text,
  p_category text,
  p_colour text,
  p_brand text,
  p_notes text,
  p_image_path text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_item_id uuid;
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  if p_image_path is null
    or pg_catalog.split_part(p_image_path, '/', 1) <> v_user_id::text
  then
    raise exception using
      errcode = '22023',
      message = 'WARDROBE_IMAGE_NOT_FOUND';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text || ':' || p_image_path, 0)
  );

  if exists (
    select 1
    from public.wardrobe_storage_cleanup_jobs
    where user_id = v_user_id
      and object_path = p_image_path
  ) then
    raise exception using
      errcode = '55000',
      message = 'WARDROBE_IMAGE_CLEANUP_IN_PROGRESS';
  end if;

  if exists (
    select 1
    from public.clothing_items
    where user_id = v_user_id
      and image_path = p_image_path
  ) then
    raise exception using
      errcode = '23505',
      message = 'WARDROBE_IMAGE_ALREADY_IN_USE';
  end if;

  if not exists (
      select 1
      from storage.objects
      where bucket_id = 'wardrobe-images'
        and name = p_image_path
    )
  then
    raise exception using
      errcode = '22023',
      message = 'WARDROBE_IMAGE_NOT_FOUND';
  end if;

  insert into public.clothing_items (
    user_id,
    name,
    category,
    colour,
    brand,
    notes,
    image_path
  )
  values (
    v_user_id,
    p_name,
    p_category,
    p_colour,
    p_brand,
    p_notes,
    p_image_path
  )
  returning id into v_item_id;

  return v_item_id;
end;
$$;

create function public.delete_clothing_item_with_cleanup(p_item_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_image_path text;
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  select image_path
  into v_image_path
  from public.clothing_items
  where id = p_item_id
    and user_id = v_user_id
  for update;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'CLOTHING_ITEM_NOT_FOUND';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text || ':' || v_image_path, 0)
  );

  insert into public.wardrobe_storage_cleanup_jobs (user_id, object_path)
  values (v_user_id, v_image_path)
  on conflict (user_id, object_path) do nothing;

  delete from public.clothing_items
  where id = p_item_id
    and user_id = v_user_id;

  return v_image_path;
end;
$$;

revoke all on function public.reserve_wardrobe_upload(uuid, bigint, bigint)
  from public, anon, authenticated;
revoke all on function public.enqueue_wardrobe_image_cleanup(uuid, text)
  from public, anon, authenticated;
revoke all on function public.release_wardrobe_upload(uuid, uuid)
  from public, anon, authenticated;
revoke all on function public.begin_account_deletion(uuid)
  from public, anon, authenticated;
grant execute on function public.reserve_wardrobe_upload(uuid, bigint, bigint)
  to service_role;
grant execute on function public.enqueue_wardrobe_image_cleanup(uuid, text)
  to service_role;
grant execute on function public.release_wardrobe_upload(uuid, uuid)
  to service_role;
grant execute on function public.begin_account_deletion(uuid) to service_role;

revoke all on function public.update_clothing_item_with_image(
  uuid, text, text, text, text, text, text
) from public, anon;
revoke all on function public.delete_clothing_item_with_cleanup(uuid)
  from public, anon;
revoke all on function public.create_clothing_item(text, text, text, text, text, text)
  from public, anon;
grant execute on function public.update_clothing_item_with_image(
  uuid, text, text, text, text, text, text
) to authenticated;
grant execute on function public.delete_clothing_item_with_cleanup(uuid)
  to authenticated;
grant execute on function public.create_clothing_item(
  text, text, text, text, text, text
) to authenticated;

revoke insert, update, delete on public.clothing_items from authenticated;
grant update (name, category, subcategory, colour, brand, notes, metadata)
  on public.clothing_items to authenticated;

commit;
