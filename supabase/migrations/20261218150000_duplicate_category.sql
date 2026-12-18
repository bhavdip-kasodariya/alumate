-- Copy a category (with its active calculation rule, rates and designs) in one transaction.
--
-- Why a function: a category is spread over four tables; copying from the app would take several
-- requests, and a dropped connection part-way would leave a half-copied category. Runs as the
-- caller (security invoker), so Row Level Security still limits everything to the signed-in user:
-- one user can never copy, or read, another user's category.
--
-- The copy keeps the source rule exactly as it is (same formulas and version number), so a copy of
-- an Excel category calculates identically. No formula is created or changed here.

create or replace function public.duplicate_category(
  p_source uuid,
  p_name text,
  p_name_gu text default null
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  src public.product_categories;
  new_id uuid;
  new_key text;
  slug text;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  if p_name is null or length(btrim(p_name)) = 0 then
    raise exception 'a category name is required';
  end if;

  select * into src from public.product_categories where id = p_source and user_id = uid;
  if not found then
    raise exception 'category not found';
  end if;
  if not exists (
    select 1 from public.calculation_rules where category_id = p_source and is_active
  ) then
    raise exception 'the category has no active calculation rule';
  end if;

  -- Stable machine key: readable slug plus a random suffix so it is always unique.
  slug := btrim(regexp_replace(lower(btrim(p_name)), '[^a-z0-9]+', '_', 'g'), '_');
  if slug = '' then
    slug := 'category';
  end if;
  new_key := left(slug, 50) || '_' || substr(md5(gen_random_uuid()::text), 1, 6);

  insert into public.product_categories (user_id, key, name, name_gu, display_order, is_active)
  values (
    uid, new_key, btrim(p_name), nullif(btrim(coalesce(p_name_gu, '')), ''),
    coalesce((select max(display_order) from public.product_categories where user_id = uid), 0) + 1,
    true
  )
  returning id into new_id;

  insert into public.calculation_rules (user_id, category_id, version, definition, is_active)
  select uid, new_id, version, definition, true
  from public.calculation_rules where category_id = p_source and is_active;

  insert into public.material_rates (user_id, category_id, cell, label, value)
  select uid, new_id, cell, label, value
  from public.material_rates where category_id = p_source;

  insert into public.window_designs
    (user_id, category_id, key, name, name_gu, block_index, illustration, display_order, is_active)
  select uid, new_id, key, name, name_gu, block_index, illustration, display_order, is_active
  from public.window_designs where category_id = p_source;

  return new_id;
end $$;

revoke all on function public.duplicate_category(uuid, text, text) from public, anon;
grant execute on function public.duplicate_category(uuid, text, text) to authenticated;
