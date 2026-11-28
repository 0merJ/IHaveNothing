begin;

create index outfits_user_created_idx
  on public.outfits (user_id, created_at desc, id);
create index outfits_user_name_idx
  on public.outfits (user_id, lower(name), id);

create function public.replace_outfit_associations(
  p_outfit_id uuid,
  p_clothing_item_ids uuid[],
  p_tag_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_valid_item_count bigint;
  v_valid_tag_count bigint;
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  if p_outfit_id is null
    or p_clothing_item_ids is null
    or p_tag_ids is null
    or pg_catalog.cardinality(p_clothing_item_ids) > 500
    or pg_catalog.cardinality(p_tag_ids) > 100
    or pg_catalog.array_position(p_clothing_item_ids, null) is not null
    or pg_catalog.array_position(p_tag_ids, null) is not null
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid outfit selection.';
  end if;

  if pg_catalog.cardinality(p_clothing_item_ids) <> (
    select pg_catalog.count(distinct selected.item_id)
    from pg_catalog.unnest(p_clothing_item_ids) as selected(item_id)
  ) or pg_catalog.cardinality(p_tag_ids) <> (
    select pg_catalog.count(distinct selected.tag_id)
    from pg_catalog.unnest(p_tag_ids) as selected(tag_id)
  ) then
    raise exception using
      errcode = '22023',
      message = 'Duplicate outfit associations are not allowed.';
  end if;

  if not exists (
    select 1
    from public.outfits
    where id = p_outfit_id
      and user_id = v_user_id
  ) then
    raise exception using
      errcode = 'P0002',
      message = 'OUTFIT_NOT_FOUND';
  end if;

  select pg_catalog.count(*)
  into v_valid_item_count
  from (
    select distinct selected.item_id
    from pg_catalog.unnest(p_clothing_item_ids) as selected(item_id)
  ) as selected
  join public.clothing_items as clothing_item
    on clothing_item.id = selected.item_id
    and clothing_item.user_id = v_user_id;

  if v_valid_item_count <> pg_catalog.cardinality(p_clothing_item_ids) then
    raise exception using
      errcode = '22023',
      message = 'Invalid clothing item selection.';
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
    and tag.scope = 'outfit';

  if v_valid_tag_count <> pg_catalog.cardinality(p_tag_ids) then
    raise exception using
      errcode = '22023',
      message = 'Invalid outfit tag selection.';
  end if;

  delete from public.outfit_items
  where user_id = v_user_id
    and outfit_id = p_outfit_id;

  insert into public.outfit_items (user_id, outfit_id, clothing_item_id)
  select
    v_user_id,
    p_outfit_id,
    selected.item_id
  from pg_catalog.unnest(p_clothing_item_ids) as selected(item_id);

  delete from public.outfit_tags
  where user_id = v_user_id
    and outfit_id = p_outfit_id;

  insert into public.outfit_tags (user_id, outfit_id, tag_id, scope)
  select
    v_user_id,
    p_outfit_id,
    selected.tag_id,
    'outfit'::public.tag_scope
  from pg_catalog.unnest(p_tag_ids) as selected(tag_id);
end;
$$;

create function public.create_outfit_with_associations(
  p_name text,
  p_description text,
  p_clothing_item_ids uuid[],
  p_tag_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_outfit_id uuid;
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  if p_name is null
    or pg_catalog.char_length(pg_catalog.btrim(p_name)) not between 1 and 100
    or (p_description is not null and pg_catalog.char_length(p_description) > 2000)
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid outfit details.';
  end if;

  insert into public.outfits (user_id, name, description)
  values (
    v_user_id,
    pg_catalog.btrim(p_name),
    nullif(pg_catalog.btrim(p_description), '')
  )
  returning id into v_outfit_id;

  perform public.replace_outfit_associations(
    v_outfit_id,
    p_clothing_item_ids,
    p_tag_ids
  );
  return v_outfit_id;
end;
$$;

create function public.update_outfit_with_associations(
  p_outfit_id uuid,
  p_name text,
  p_description text,
  p_clothing_item_ids uuid[],
  p_tag_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  if p_outfit_id is null
    or p_name is null
    or pg_catalog.char_length(pg_catalog.btrim(p_name)) not between 1 and 100
    or (p_description is not null and pg_catalog.char_length(p_description) > 2000)
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid outfit details.';
  end if;

  perform 1
  from public.outfits
  where id = p_outfit_id
    and user_id = v_user_id
  for update;

  if not found then
    raise exception using
      errcode = 'P0002',
      message = 'OUTFIT_NOT_FOUND';
  end if;

  update public.outfits
  set
    name = pg_catalog.btrim(p_name),
    description = nullif(pg_catalog.btrim(p_description), '')
  where id = p_outfit_id
    and user_id = v_user_id;

  perform public.replace_outfit_associations(
    p_outfit_id,
    p_clothing_item_ids,
    p_tag_ids
  );
end;
$$;

create function public.list_user_outfits(
  p_query text,
  p_tag_ids uuid[],
  p_sort text,
  p_limit integer,
  p_offset integer
)
returns table (
  id uuid,
  user_id uuid,
  name text,
  description text,
  created_at timestamptz,
  updated_at timestamptz,
  item_count integer,
  is_incomplete boolean,
  total_count bigint
)
language plpgsql
stable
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

  if p_query is not null and pg_catalog.char_length(pg_catalog.btrim(p_query)) > 100 then
    raise exception using
      errcode = '22023',
      message = 'Search query is too long.';
  end if;

  if p_tag_ids is null
    or pg_catalog.cardinality(p_tag_ids) > 100
    or pg_catalog.array_position(p_tag_ids, null) is not null
    or p_sort is null
    or p_sort not in ('recent', 'name')
    or p_limit is null
    or p_limit not between 1 and 50
    or p_offset is null
    or p_offset < 0
    or p_offset > 100000
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid outfit filters.';
  end if;

  if pg_catalog.cardinality(p_tag_ids) <> (
    select pg_catalog.count(distinct selected.tag_id)
    from pg_catalog.unnest(p_tag_ids) as selected(tag_id)
  ) then
    raise exception using
      errcode = '22023',
      message = 'Duplicate outfit tag filters are not allowed.';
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
    and tag.scope = 'outfit';

  if v_valid_tag_count <> pg_catalog.cardinality(p_tag_ids) then
    raise exception using
      errcode = '22023',
      message = 'Invalid outfit tag filter.';
  end if;

  return query
  with outfit_rows as (
    select
      outfit.id,
      outfit.user_id,
      outfit.name,
      outfit.description,
      outfit.created_at,
      outfit.updated_at,
      pg_catalog.count(outfit_item.clothing_item_id)::integer as item_count
    from public.outfits as outfit
    left join public.outfit_items as outfit_item
      on outfit_item.user_id = outfit.user_id
      and outfit_item.outfit_id = outfit.id
    where outfit.user_id = v_user_id
      and (
        p_query is null
        or pg_catalog.strpos(
          pg_catalog.lower(outfit.name),
          pg_catalog.lower(pg_catalog.btrim(p_query))
        ) > 0
      )
      and (
        pg_catalog.cardinality(p_tag_ids) = 0
        or exists (
          select 1
          from public.outfit_tags as outfit_tag
          where outfit_tag.user_id = v_user_id
            and outfit_tag.outfit_id = outfit.id
            and outfit_tag.scope = 'outfit'
            and outfit_tag.tag_id = any (p_tag_ids)
        )
      )
    group by outfit.id
  ),
  counted_outfits as (
    select
      outfit_rows.*,
      pg_catalog.count(*) over () as total_count
    from outfit_rows
  )
  select
    counted_outfits.id,
    counted_outfits.user_id,
    counted_outfits.name,
    counted_outfits.description,
    counted_outfits.created_at,
    counted_outfits.updated_at,
    counted_outfits.item_count,
    counted_outfits.item_count = 0,
    counted_outfits.total_count
  from counted_outfits
  order by
    case when p_sort = 'name' then pg_catalog.lower(counted_outfits.name) end asc nulls last,
    case when p_sort = 'recent' then counted_outfits.created_at end desc nulls last,
    counted_outfits.id
  limit p_limit
  offset p_offset;
end;
$$;

create function public.search_user_clothing_for_outfit(
  p_query text,
  p_category text,
  p_limit integer,
  p_offset integer
)
returns table (
  id uuid,
  user_id uuid,
  name text,
  category text,
  subcategory text,
  colour text,
  brand text,
  image_path text,
  created_at timestamptz
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception using
      errcode = '42501',
      message = 'Authentication is required.';
  end if;

  if (p_query is not null and pg_catalog.char_length(pg_catalog.btrim(p_query)) > 100)
    or (
      p_category is not null
      and p_category not in ('Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories')
    )
    or p_limit is null
    or p_limit not between 1 and 50
    or p_offset is null
    or p_offset < 0
    or p_offset > 100000
  then
    raise exception using
      errcode = '22023',
      message = 'Invalid clothing search.';
  end if;

  return query
  select
    clothing_item.id,
    clothing_item.user_id,
    clothing_item.name,
    clothing_item.category,
    clothing_item.subcategory,
    clothing_item.colour,
    clothing_item.brand,
    clothing_item.image_path,
    clothing_item.created_at
  from public.clothing_items as clothing_item
  where clothing_item.user_id = v_user_id
    and (p_category is null or clothing_item.category = p_category)
    and (
      p_query is null
      or pg_catalog.strpos(
        pg_catalog.lower(
          pg_catalog.concat_ws(
            ' ',
            clothing_item.name,
            clothing_item.category,
            clothing_item.subcategory,
            clothing_item.colour,
            clothing_item.brand
          )
        ),
        pg_catalog.lower(pg_catalog.btrim(p_query))
      ) > 0
    )
  order by clothing_item.created_at desc, clothing_item.id desc
  limit p_limit
  offset p_offset;
end;
$$;

revoke all on function public.replace_outfit_associations(uuid, uuid[], uuid[])
  from public, anon;
revoke all on function public.create_outfit_with_associations(
  text, text, uuid[], uuid[]
) from public, anon;
revoke all on function public.update_outfit_with_associations(
  uuid, text, text, uuid[], uuid[]
) from public, anon;
revoke all on function public.list_user_outfits(
  text, uuid[], text, integer, integer
) from public, anon;
revoke all on function public.search_user_clothing_for_outfit(
  text, text, integer, integer
) from public, anon;

grant execute on function public.replace_outfit_associations(uuid, uuid[], uuid[])
  to authenticated;
grant execute on function public.create_outfit_with_associations(
  text, text, uuid[], uuid[]
) to authenticated;
grant execute on function public.update_outfit_with_associations(
  uuid, text, text, uuid[], uuid[]
) to authenticated;
grant execute on function public.list_user_outfits(
  text, uuid[], text, integer, integer
) to authenticated;
grant execute on function public.search_user_clothing_for_outfit(
  text, text, integer, integer
) to authenticated;

commit;
