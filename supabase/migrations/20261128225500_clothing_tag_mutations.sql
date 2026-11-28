begin;

create function public.replace_clothing_item_tags(
  p_item_id uuid,
  p_tag_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_valid_tag_count bigint;
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  if p_item_id is null
    or p_tag_ids is null
    or pg_catalog.array_position(p_tag_ids, null) is not null
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid clothing tag selection.';
  end if;

  if pg_catalog.cardinality(p_tag_ids) <> (
    select pg_catalog.count(distinct selected.tag_id)
    from pg_catalog.unnest(p_tag_ids) as selected(tag_id)
  ) then
    raise exception using
      errcode = '22023',
      message = 'Duplicate clothing tags are not allowed.';
  end if;

  if not exists (
    select 1
    from public.clothing_items
    where id = p_item_id
      and user_id = v_user_id
  ) then
    raise exception using
      errcode = 'P0002',
      message = 'CLOTHING_ITEM_NOT_FOUND';
  end if;

  select pg_catalog.count(*)
  into v_valid_tag_count
  from (
    select distinct selected.tag_id
    from pg_catalog.unnest(p_tag_ids) as selected(tag_id)
  ) as selected
  join public.tags as tag
    on tag.id = selected.tag_id
    and tag.user_id = v_user_id
    and tag.scope = 'clothing';

  if v_valid_tag_count <> pg_catalog.cardinality(p_tag_ids) then
    raise exception using
      errcode = '22023',
      message = 'Invalid clothing tag selection.';
  end if;

  delete from public.clothing_item_tags
  where user_id = v_user_id
    and clothing_item_id = p_item_id;

  insert into public.clothing_item_tags (
    user_id,
    clothing_item_id,
    tag_id,
    scope
  )
  select
    v_user_id,
    p_item_id,
    selected.tag_id,
    'clothing'::public.tag_scope
  from pg_catalog.unnest(p_tag_ids) as selected(tag_id);
end;
$$;

create function public.create_clothing_item_with_tags(
  p_name text,
  p_category text,
  p_colour text,
  p_brand text,
  p_notes text,
  p_image_path text,
  p_tag_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item_id uuid;
begin
  v_item_id := public.create_clothing_item(
    p_name,
    p_category,
    p_colour,
    p_brand,
    p_notes,
    p_image_path
  );
  perform public.replace_clothing_item_tags(v_item_id, p_tag_ids);
  return v_item_id;
end;
$$;

create function public.update_clothing_item_with_tags(
  p_item_id uuid,
  p_name text,
  p_category text,
  p_colour text,
  p_brand text,
  p_notes text,
  p_image_path text,
  p_tag_ids uuid[]
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_old_image_path text;
begin
  v_old_image_path := public.update_clothing_item_with_image(
    p_item_id,
    p_name,
    p_category,
    p_colour,
    p_brand,
    p_notes,
    p_image_path
  );
  perform public.replace_clothing_item_tags(p_item_id, p_tag_ids);
  return v_old_image_path;
end;
$$;

revoke all on function public.replace_clothing_item_tags(uuid, uuid[])
  from public, anon;
revoke all on function public.create_clothing_item_with_tags(
  text, text, text, text, text, text, uuid[]
) from public, anon;
revoke all on function public.update_clothing_item_with_tags(
  uuid, text, text, text, text, text, text, uuid[]
) from public, anon;

grant execute on function public.replace_clothing_item_tags(uuid, uuid[])
  to authenticated;
grant execute on function public.create_clothing_item_with_tags(
  text, text, text, text, text, text, uuid[]
) to authenticated;
grant execute on function public.update_clothing_item_with_tags(
  uuid, text, text, text, text, text, text, uuid[]
) to authenticated;

commit;
