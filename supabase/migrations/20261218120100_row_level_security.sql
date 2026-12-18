-- Row Level Security: a user can read and change only rows they own. No admin role exists.
-- anon (not signed in) gets no policies, so it sees nothing.

alter table public.profiles enable row level security;
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Rows are created by the sign-up trigger only; users cannot insert or delete their profile.

do $$
declare
  t text;
begin
  foreach t in array array[
    'product_categories', 'calculation_rules', 'material_rates', 'window_designs',
    'customers', 'quotations', 'quotation_groups', 'quotation_items'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (user_id = (select auth.uid()))',
      t || '_select', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (user_id = (select auth.uid()))',
      t || '_insert', t);
    execute format(
      'create policy %I on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t || '_update', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated using (user_id = (select auth.uid()))',
      t || '_delete', t);
  end loop;
end $$;

-- A rule version is immutable once saved: only is_active may change (activate/deactivate).
revoke update on public.calculation_rules from authenticated;
grant update (is_active) on public.calculation_rules to authenticated;

-- Never expose these tables to signed-out clients.
revoke all on all tables in schema public from anon;
