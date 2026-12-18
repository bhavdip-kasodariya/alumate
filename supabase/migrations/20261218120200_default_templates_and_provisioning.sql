-- Read-only default templates (the 11 Excel categories) and the function that copies them
-- into a new user's account at registration. Decision: clone per user (full isolation,
-- simple RLS). Later fixes to the defaults do not change existing users automatically.

create table public.default_categories (
  key text primary key check (key ~ '^[a-z0-9_]{1,64}$'),
  name text not null,
  name_gu text,
  display_order integer not null
);
create table public.default_rules (
  category_key text primary key references public.default_categories (key) on delete cascade,
  rule_version integer not null check (rule_version > 0),
  definition jsonb not null
);
create table public.default_designs (
  category_key text not null references public.default_categories (key) on delete cascade,
  key text not null,
  name text not null,
  name_gu text,
  block_index smallint not null check (block_index >= 0),
  illustration jsonb not null default '{}',
  display_order integer not null,
  primary key (category_key, key)
);

alter table public.default_categories enable row level security;
alter table public.default_rules enable row level security;
alter table public.default_designs enable row level security;
create policy default_categories_read on public.default_categories for select to authenticated using (true);
create policy default_rules_read on public.default_rules for select to authenticated using (true);
create policy default_designs_read on public.default_designs for select to authenticated using (true);
-- No insert/update/delete policies: defaults change only through migrations.
revoke all on public.default_categories, public.default_rules, public.default_designs from anon;
revoke insert, update, delete, truncate on public.default_categories, public.default_rules, public.default_designs from authenticated;

-- Copy defaults into one user's account. Safe to call twice (does nothing if already done).
create or replace function public.provision_user_defaults(p_user_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  cat record;
  new_category_id uuid;
begin
  insert into public.profiles (id) values (p_user_id) on conflict (id) do nothing;
  if exists (select 1 from public.product_categories where user_id = p_user_id) then
    return;
  end if;

  for cat in select * from public.default_categories order by display_order loop
    insert into public.product_categories (user_id, key, name, name_gu, display_order)
    values (p_user_id, cat.key, cat.name, cat.name_gu, cat.display_order)
    returning id into new_category_id;

    insert into public.calculation_rules (user_id, category_id, version, definition, is_active)
    select p_user_id, new_category_id, r.rule_version, r.definition, true
    from public.default_rules r where r.category_key = cat.key;

    insert into public.material_rates (user_id, category_id, cell, label, value)
    select p_user_id, new_category_id, p.item ->> 'cell', coalesce(p.item ->> 'label', ''),
           (p.item ->> 'default')::numeric
    from public.default_rules r,
         lateral jsonb_array_elements(r.definition -> 'parameters') as p(item)
    where r.category_key = cat.key;

    insert into public.window_designs
      (user_id, category_id, key, name, name_gu, block_index, illustration, display_order)
    select p_user_id, new_category_id, d.key, d.name, d.name_gu, d.block_index, d.illustration, d.display_order
    from public.default_designs d where d.category_key = cat.key;
  end loop;
end $$;

revoke all on function public.provision_user_defaults(uuid) from public, anon, authenticated;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.provision_user_defaults(new.id);
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Next quotation number for the signed-in user, e.g. QT-0001. Atomic; gaps are possible if the
-- quotation insert later fails.
create or replace function public.next_quotation_number() returns text
language plpgsql security invoker set search_path = '' as $$
declare
  p public.profiles;
begin
  update public.profiles set quotation_counter = quotation_counter + 1
  where id = (select auth.uid())
  returning * into p;
  if not found then
    raise exception 'profile not found';
  end if;
  return p.quotation_prefix || '-' || lpad(p.quotation_counter::text, 4, '0');
end $$;
revoke all on function public.next_quotation_number() from public, anon;
grant execute on function public.next_quotation_number() to authenticated;
