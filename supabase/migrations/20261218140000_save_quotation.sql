-- Quotation amounts are stored exactly as calculated. numeric(16,4) would round at 4 decimals,
-- which can flip a displayed 2-decimal value at a rounding edge; plain numeric keeps every digit
-- the engine produced, so a regenerated PDF always shows the original amounts.
alter table public.quotations alter column total_amount type numeric;
alter table public.quotation_groups
  alter column billing_sqft type numeric,
  alter column rate type numeric,
  alter column amount type numeric;

-- Atomic save of a whole quotation (header + category groups + items) in one transaction.
--
-- Why a function: the app would otherwise issue several separate requests, and a failure or
-- dropped connection part-way would leave a quotation without its items. Runs as the caller
-- (security invoker), so Row Level Security still limits everything to the signed-in user.
--
-- Rules:
--  * Same client_request_id => same quotation (a retry or double tap never creates a second one).
--  * Only drafts can be changed; a completed quotation is a frozen snapshot (duplicate it instead).
--  * Items without a priced sheet row are rejected by the table constraint, not silently dropped.
--  * Numbers are stored exactly as sent; nothing is recalculated or rounded here.

create or replace function public.save_quotation(p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  qid uuid;
  qnumber text;
  existing public.quotations;
  req uuid := nullif(p ->> 'client_request_id', '')::uuid;
  new_status text := coalesce(p ->> 'status', 'draft');
  g jsonb;
  it jsonb;
  gid uuid;
  gpos integer := 0;
  ipos integer;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if new_status not in ('draft', 'completed') then
    raise exception 'invalid status';
  end if;

  if nullif(p ->> 'id', '') is not null then
    -- Editing an existing quotation.
    select * into existing from public.quotations
      where id = (p ->> 'id')::uuid and user_id = uid for update;
    if not found then
      raise exception 'quotation not found' using errcode = 'P0002';
    end if;
    if existing.status = 'completed' then
      raise exception 'a completed quotation cannot be changed' using errcode = 'P0001';
    end if;
    qid := existing.id;
    qnumber := existing.number;
    update public.quotations set
      status = new_status,
      customer_id = nullif(p ->> 'customer_id', '')::uuid,
      customer_snapshot = coalesce(p -> 'customer_snapshot', '{}'),
      business_snapshot = coalesce(p -> 'business_snapshot', '{}'),
      terms = coalesce(p ->> 'terms', ''),
      notes = coalesce(p ->> 'notes', ''),
      pdf_language = coalesce(p ->> 'pdf_language', 'en'),
      total_amount = coalesce((p ->> 'total_amount')::numeric, 0),
      completed_at = case when new_status = 'completed' then now() else null end
    where id = qid;
    delete from public.quotation_groups where quotation_id = qid and user_id = uid;
  else
    -- New quotation: a retry with the same request id returns the one already saved.
    if req is not null then
      select * into existing from public.quotations where user_id = uid and client_request_id = req;
      if found then
        return jsonb_build_object('id', existing.id, 'number', existing.number, 'status', existing.status);
      end if;
    end if;
    qnumber := public.next_quotation_number();
    insert into public.quotations (
      user_id, customer_id, number, status, customer_snapshot, business_snapshot, terms, notes,
      pdf_language, total_amount, client_request_id, completed_at
    ) values (
      uid, nullif(p ->> 'customer_id', '')::uuid, qnumber, new_status,
      coalesce(p -> 'customer_snapshot', '{}'), coalesce(p -> 'business_snapshot', '{}'),
      coalesce(p ->> 'terms', ''), coalesce(p ->> 'notes', ''), coalesce(p ->> 'pdf_language', 'en'),
      coalesce((p ->> 'total_amount')::numeric, 0), req,
      case when new_status = 'completed' then now() else null end
    ) returning id into qid;
  end if;

  for g in select * from jsonb_array_elements(coalesce(p -> 'groups', '[]')) loop
    insert into public.quotation_groups (
      user_id, quotation_id, position, category_id, category_snapshot, rule_key, rule_version,
      parameters, results, billing_sqft, rate, amount
    ) values (
      uid, qid, gpos, nullif(g ->> 'category_id', '')::uuid, g -> 'category_snapshot',
      g ->> 'rule_key', (g ->> 'rule_version')::integer, g -> 'parameters', g -> 'results',
      coalesce((g ->> 'billing_sqft')::numeric, 0), (g ->> 'rate')::numeric,
      coalesce((g ->> 'amount')::numeric, 0)
    ) returning id into gid;
    ipos := 0;
    for it in select * from jsonb_array_elements(coalesce(g -> 'items', '[]')) loop
      insert into public.quotation_items (
        user_id, group_id, position, design_snapshot, block_index, sheet_row, length, height, qty
      ) values (
        uid, gid, ipos, it -> 'design_snapshot', (it ->> 'block_index')::smallint,
        (it ->> 'sheet_row')::integer, (it ->> 'length')::numeric, (it ->> 'height')::numeric,
        (it ->> 'qty')::integer
      );
      ipos := ipos + 1;
    end loop;
    gpos := gpos + 1;
  end loop;

  return jsonb_build_object('id', qid, 'number', qnumber, 'status', new_status);
end $$;

revoke all on function public.save_quotation(jsonb) from public, anon;
grant execute on function public.save_quotation(jsonb) to authenticated;

-- next_quotation_number is called inside save_quotation, which runs as the user, so it keeps its
-- existing grant to authenticated. profiles.quotation_counter is only changed through it.
