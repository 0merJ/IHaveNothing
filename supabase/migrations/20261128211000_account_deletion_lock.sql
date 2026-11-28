begin;

create table public.account_deletion_locks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default pg_catalog.now()
);

alter table public.account_deletion_locks enable row level security;
revoke all on public.account_deletion_locks from public, anon, authenticated;
grant select, insert, update, delete
  on public.account_deletion_locks to service_role;

create function public.wardrobe_storage_access_allowed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and not exists (
      select 1
      from public.account_deletion_locks
      where user_id = auth.uid()
    );
$$;

revoke all on function public.wardrobe_storage_access_allowed()
  from public, anon;
grant execute on function public.wardrobe_storage_access_allowed()
  to authenticated;

drop policy "Users can read their wardrobe images" on storage.objects;
create policy "Users can read their wardrobe images"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'wardrobe-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select public.wardrobe_storage_access_allowed())
);

drop policy "Users can upload their wardrobe images" on storage.objects;
create policy "Users can upload their wardrobe images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'wardrobe-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select public.wardrobe_storage_access_allowed())
);

drop policy "Users can update their wardrobe images" on storage.objects;
create policy "Users can update their wardrobe images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'wardrobe-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select public.wardrobe_storage_access_allowed())
)
with check (
  bucket_id = 'wardrobe-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select public.wardrobe_storage_access_allowed())
);

drop policy "Users can delete their wardrobe images" on storage.objects;
create policy "Users can delete their wardrobe images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'wardrobe-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select public.wardrobe_storage_access_allowed())
);

commit;
