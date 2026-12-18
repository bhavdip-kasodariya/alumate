-- Table privileges for signed-in users.
--
-- Row Level Security only filters rows; the role also needs the SQL privilege first. This project
-- does not auto-grant new tables to the API roles, so without this every app query fails with
-- "permission denied". Grants are explicit and minimal: the signed-in role only, and only what the
-- policies already allow. anon gets nothing; default_* templates are read by the sign-up trigger
-- (SECURITY DEFINER), so signed-in users need no access to them.

grant usage on schema public to authenticated;

grant select, insert, update, delete on
  public.product_categories,
  public.window_designs,
  public.material_rates,
  public.customers,
  public.quotation_groups,
  public.quotation_items,
  public.quotations
to authenticated;

-- A rule version is immutable (see the row level security migration): no blanket UPDATE here.
-- The column grant on is_active from that migration stays in place.
grant select, insert, delete on public.calculation_rules to authenticated;

-- Profiles are created by the sign-up trigger; users read and edit their own, never insert/delete.
grant select, update on public.profiles to authenticated;
