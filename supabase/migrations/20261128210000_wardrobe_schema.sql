begin;

create type public.tag_scope as enum ('clothing', 'outfit');

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create table public.clothing_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  category text not null check (
    category in ('Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories')
  ),
  subcategory text check (
    subcategory is null or char_length(btrim(subcategory)) between 1 and 60
  ),
  colour text check (colour is null or char_length(btrim(colour)) <= 80),
  brand text check (brand is null or char_length(btrim(brand)) <= 100),
  notes text check (notes is null or char_length(notes) <= 2000),
  image_path text not null check (
    split_part(image_path, '/', 1) = user_id::text
    and array_length(string_to_array(image_path, '/'), 1) >= 2
    and image_path !~ '(^/|//|(^|/)\.\.?(/|$))'
  ),
  metadata jsonb not null default '{}'::jsonb check (
    jsonb_typeof(metadata) = 'object'
  ),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint clothing_items_user_id_id_key unique (user_id, id)
);

create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  description text check (description is null or char_length(description) <= 2000),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint outfits_user_id_id_key unique (user_id, id)
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  scope public.tag_scope not null,
  name text not null check (
    name = btrim(name) and char_length(name) between 1 and 50
  ),
  created_at timestamptz not null default pg_catalog.now(),
  constraint tags_user_id_id_scope_key unique (user_id, id, scope)
);

create unique index tags_user_scope_name_key
  on public.tags (user_id, scope, lower(name));

create table public.outfit_items (
  user_id uuid not null,
  outfit_id uuid not null,
  clothing_item_id uuid not null,
  created_at timestamptz not null default pg_catalog.now(),
  primary key (user_id, outfit_id, clothing_item_id),
  constraint outfit_items_outfit_owner_fkey
    foreign key (user_id, outfit_id)
    references public.outfits (user_id, id)
    on delete cascade,
  constraint outfit_items_clothing_owner_fkey
    foreign key (user_id, clothing_item_id)
    references public.clothing_items (user_id, id)
    on delete cascade
);

create table public.clothing_item_tags (
  user_id uuid not null,
  clothing_item_id uuid not null,
  tag_id uuid not null,
  scope public.tag_scope not null default 'clothing'
    check (scope = 'clothing'),
  primary key (user_id, clothing_item_id, tag_id),
  constraint clothing_item_tags_item_owner_fkey
    foreign key (user_id, clothing_item_id)
    references public.clothing_items (user_id, id)
    on delete cascade,
  constraint clothing_item_tags_tag_scope_fkey
    foreign key (user_id, tag_id, scope)
    references public.tags (user_id, id, scope)
    on delete cascade
);

create table public.outfit_tags (
  user_id uuid not null,
  outfit_id uuid not null,
  tag_id uuid not null,
  scope public.tag_scope not null default 'outfit'
    check (scope = 'outfit'),
  primary key (user_id, outfit_id, tag_id),
  constraint outfit_tags_outfit_owner_fkey
    foreign key (user_id, outfit_id)
    references public.outfits (user_id, id)
    on delete cascade,
  constraint outfit_tags_tag_scope_fkey
    foreign key (user_id, tag_id, scope)
    references public.tags (user_id, id, scope)
    on delete cascade
);

create table public.outfit_favourites (
  user_id uuid not null references auth.users (id) on delete cascade,
  outfit_id uuid not null,
  created_at timestamptz not null default pg_catalog.now(),
  primary key (user_id, outfit_id),
  constraint outfit_favourites_outfit_owner_fkey
    foreign key (user_id, outfit_id)
    references public.outfits (user_id, id)
    on delete cascade
);

create table public.wear_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  outfit_id uuid not null,
  worn_at timestamptz not null default pg_catalog.now(),
  constraint wear_events_outfit_owner_fkey
    foreign key (user_id, outfit_id)
    references public.outfits (user_id, id)
    on delete cascade
);

create index clothing_items_user_category_created_idx
  on public.clothing_items (user_id, category, created_at desc);
create index outfits_user_updated_idx
  on public.outfits (user_id, updated_at desc);
create index outfit_items_item_outfit_idx
  on public.outfit_items (user_id, clothing_item_id, outfit_id);
create index clothing_item_tags_tag_item_idx
  on public.clothing_item_tags (user_id, tag_id, clothing_item_id);
create index outfit_tags_tag_outfit_idx
  on public.outfit_tags (user_id, tag_id, outfit_id);
create index outfit_favourites_user_created_idx
  on public.outfit_favourites (user_id, created_at desc);
create index wear_events_user_outfit_worn_idx
  on public.wear_events (user_id, outfit_id, worn_at desc);

create trigger set_clothing_items_updated_at
before update on public.clothing_items
for each row execute function public.set_updated_at();

create trigger set_outfits_updated_at
before update on public.outfits
for each row execute function public.set_updated_at();

create view public.outfit_summaries
with (security_invoker = true)
as
select
  outfit.id,
  outfit.user_id,
  outfit.name,
  outfit.description,
  outfit.created_at,
  outfit.updated_at,
  coalesce(items.item_count, 0)::integer as item_count,
  coalesce(wears.wear_count, 0)::integer as wear_count,
  wears.last_worn,
  coalesce(items.item_count, 0) = 0 as is_incomplete
from public.outfits as outfit
left join (
  select user_id, outfit_id, count(*) as item_count
  from public.outfit_items
  group by user_id, outfit_id
) as items
  on items.user_id = outfit.user_id and items.outfit_id = outfit.id
left join (
  select user_id, outfit_id, count(*) as wear_count, max(worn_at) as last_worn
  from public.wear_events
  group by user_id, outfit_id
) as wears
  on wears.user_id = outfit.user_id and wears.outfit_id = outfit.id;

alter table public.clothing_items enable row level security;
alter table public.outfits enable row level security;
alter table public.tags enable row level security;
alter table public.outfit_items enable row level security;
alter table public.clothing_item_tags enable row level security;
alter table public.outfit_tags enable row level security;
alter table public.outfit_favourites enable row level security;
alter table public.wear_events enable row level security;

create policy "Users manage their clothing items"
on public.clothing_items
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their outfits"
on public.outfits
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their tags"
on public.tags
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their outfit items"
on public.outfit_items
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their clothing item tags"
on public.clothing_item_tags
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their outfit tags"
on public.outfit_tags
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their outfit favourites"
on public.outfit_favourites
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their wear events"
on public.wear_events
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on public.clothing_items from public, anon;
revoke all on public.outfits from public, anon;
revoke all on public.tags from public, anon;
revoke all on public.outfit_items from public, anon;
revoke all on public.clothing_item_tags from public, anon;
revoke all on public.outfit_tags from public, anon;
revoke all on public.outfit_favourites from public, anon;
revoke all on public.wear_events from public, anon;
revoke all on public.outfit_summaries from public, anon;
revoke all on type public.tag_scope from public, anon;

grant usage on schema public to authenticated;
grant usage on type public.tag_scope to authenticated;
grant select, insert, update, delete on public.clothing_items to authenticated;
grant select, insert, update, delete on public.outfits to authenticated;
grant select, insert, update, delete on public.tags to authenticated;
grant select, insert, update, delete on public.outfit_items to authenticated;
grant select, insert, update, delete on public.clothing_item_tags to authenticated;
grant select, insert, update, delete on public.outfit_tags to authenticated;
grant select, insert, update, delete on public.outfit_favourites to authenticated;
grant select, insert, update, delete on public.wear_events to authenticated;
grant select on public.outfit_summaries to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;

commit;
