-- AluMate core schema. Every user owns a private copy of their categories, rules, rates,
-- customers and quotations (single user role, no admin). Child tables carry user_id and use
-- composite foreign keys (id, user_id) so a row can never point at another user's parent.
-- Excel quirks are NOT corrected here: rule definitions are stored exactly as exported.

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- profiles
-- One row per user: business details, quotation preferences and app preferences.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  business_name text not null default '',
  business_address text not null default '',
  business_phone text not null default '',
  business_email text not null default '',
  quotation_prefix text not null default 'QT' check (quotation_prefix ~ '^[A-Za-z0-9]{1,8}$'),
  quotation_terms text not null default '',
  quotation_counter integer not null default 0 check (quotation_counter >= 0),
  language text not null default 'en' check (language in ('en', 'gu')),
  pdf_language text not null default 'en' check (pdf_language in ('en', 'gu')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------- product categories
create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9_]{1,64}$'),
  name text not null check (length(btrim(name)) > 0),
  name_gu text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, key)
);
create index product_categories_user_order on public.product_categories (user_id, display_order);
create trigger product_categories_updated_at before update on public.product_categories
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------- calculation rules
-- One row per rule VERSION. A saved rule version is never edited: a change creates a new
-- version, and exactly one version per category is active.
create table public.calculation_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  category_id uuid not null,
  version integer not null check (version > 0),
  definition jsonb not null check (jsonb_typeof(definition) = 'object'),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (category_id, user_id) references public.product_categories (id, user_id) on delete cascade,
  unique (id, user_id),
  unique (category_id, version)
);
create unique index calculation_rules_one_active on public.calculation_rules (category_id) where is_active;
create index calculation_rules_user on public.calculation_rules (user_id);

-- ---------------------------------------------------------- material rates
-- Per-user, per-category values of the rule's parameter cells (aluminium rate, glass rate,
-- labour, profit ...). Defaults come from the Excel sheet when the user is created.
create table public.material_rates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  category_id uuid not null,
  cell text not null check (cell ~ '^[A-Z]{1,3}[1-9][0-9]*$'),
  label text not null default '',
  value numeric(14, 4) not null,
  updated_at timestamptz not null default now(),
  foreign key (category_id, user_id) references public.product_categories (id, user_id) on delete cascade,
  unique (category_id, cell)
);
create index material_rates_user on public.material_rates (user_id);
create trigger material_rates_updated_at before update on public.material_rates
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------- window designs
-- A selectable design inside a category. block_index points at the rule's input block
-- (e.g. 0 = "2 TRACK"). `illustration` drives the parametric SVG, e.g. {"kind":"sliding","tracks":2}.
create table public.window_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  category_id uuid not null,
  key text not null check (key ~ '^[a-z0-9_]{1,64}$'),
  name text not null check (length(btrim(name)) > 0),
  name_gu text,
  block_index smallint not null check (block_index >= 0),
  illustration jsonb not null default '{}',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, user_id) references public.product_categories (id, user_id) on delete cascade,
  unique (category_id, key)
);
create index window_designs_user on public.window_designs (user_id, category_id, display_order);
create trigger window_designs_updated_at before update on public.window_designs
  for each row execute function public.set_updated_at();

-- --------------------------------------------------------------- customers
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index customers_user_name on public.customers (user_id, lower(name));
create index customers_user_updated on public.customers (user_id, updated_at desc, id);
create trigger customers_updated_at before update on public.customers
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------- quotations
-- A quotation is a frozen snapshot: customer/business details, rates, inputs and results are
-- stored so the PDF can be regenerated later without recalculating. PDFs are never stored.
create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_id uuid,
  number text not null,
  status text not null default 'draft' check (status in ('draft', 'completed')),
  customer_snapshot jsonb not null default '{}',
  business_snapshot jsonb not null default '{}',
  terms text not null default '',
  notes text not null default '',
  pdf_language text not null default 'en' check (pdf_language in ('en', 'gu')),
  total_amount numeric(16, 4) not null default 0,
  -- Set by the app once per "Save" so a double tap or retry cannot create two quotations.
  client_request_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  check ((status = 'completed') = (completed_at is not null)),
  foreign key (customer_id, user_id) references public.customers (id, user_id) on delete set null (customer_id),
  unique (id, user_id),
  unique (user_id, number),
  unique (user_id, client_request_id)
);
create index quotations_user_updated on public.quotations (user_id, updated_at desc, id);
create index quotations_user_status on public.quotations (user_id, status, updated_at desc);
create index quotations_customer on public.quotations (customer_id) where customer_id is not null;
create trigger quotations_updated_at before update on public.quotations
  for each row execute function public.set_updated_at();

-- One group per category used in the quotation. Excel prices a whole sheet at once, so the
-- quotation amount of a category is the sheet's own result, flat charges included once.
create table public.quotation_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  quotation_id uuid not null,
  position integer not null check (position >= 0),
  category_id uuid,                    -- reference only; no FK so deleting a category keeps history
  category_snapshot jsonb not null,    -- {key, name, name_gu}
  rule_key text not null,
  rule_version integer not null,
  parameters jsonb not null,           -- rates actually used (cell -> value)
  results jsonb not null,              -- every formula cell value (cell -> number | "#DIV/0!")
  billing_sqft numeric(16, 4) not null default 0,
  rate numeric(16, 4),                 -- null when the sheet shows #DIV/0!
  amount numeric(16, 4) not null default 0,
  foreign key (quotation_id, user_id) references public.quotations (id, user_id) on delete cascade,
  unique (id, user_id),
  unique (quotation_id, position)
);
create index quotation_groups_user on public.quotation_groups (user_id);

create table public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  group_id uuid not null,
  position integer not null check (position >= 0),
  design_snapshot jsonb not null,      -- {key, name, name_gu, illustration}
  block_index smallint not null check (block_index >= 0),
  sheet_row integer not null check (sheet_row > 0), -- row used in the rule; an item without a row would be unpriced, so it cannot be saved
  length numeric(9, 3) not null check (length >= 0),
  height numeric(9, 3) not null check (height >= 0),
  qty integer not null check (qty > 0),
  foreign key (group_id, user_id) references public.quotation_groups (id, user_id) on delete cascade,
  unique (group_id, position)
);
create index quotation_items_user on public.quotation_items (user_id);
