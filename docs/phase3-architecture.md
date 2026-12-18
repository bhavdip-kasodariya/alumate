# Phase 3: configuration, calculation engine and database

## Calculation engine (`src/core/calculation`)

A **rule** is one Excel worksheet stored as data (`supabase/seed/rules/<key>.rule.json`, generated from the
workbook by `tools/excel-seed/export_rules.py`): input blocks, parameter cells (rates), the sheet's quotation cells and
every formula cell verbatim.

| File | Role |
|---|---|
| `parser.ts` | Parses the Excel subset used by the workbook: numbers, cell refs, ranges, `+ - * /`, unary minus, `< <= > >= = <>`, `IF`, `CEILING`, `SUM`. Anything else (other functions, strings, JavaScript) is rejected. No `eval`. |
| `compile.ts` | Validates a rule before use: syntax, unsupported functions, wrong argument counts, circular references, formulas overwriting inputs/parameters. Returns the dependency order. Invalid rules throw `RuleValidationError` listing **all** problems. |
| `evaluate.ts` | Excel semantics: blank cells read 0, `IF` evaluates only the branch taken, `CEILING` on negatives rounds toward zero, `#DIV/0!` and friends propagate as values. |
| `engine.ts` | `calculate(rule, {inputs, parameters})`: pure, deterministic, no rounding (rounding is display only). |
| `placeItems.ts` | Puts quotation items into the rows of their block like typing them into Excel; items beyond a block's rows are returned as `overflow` (the UI must warn; they are not calculated). |

Parity: `tests/unit/calculation/excelParity.test.ts` runs 176 fixture checks: the shipped rules against 88 fixtures (11 sheets x 8 input sets; SLIM and 42 MM use the approved-corrections fixtures) and, with the approved correction undone, the original Excel against its 88 fixtures (expected values
recalculated by LibreOffice) and compares **every formula cell** (5,660 formulas). Breaking `CEILING` makes 81 of 100 tests fail,
so the tests do detect changes.

## Configuration layer (`src/core/configuration`)

`fetchCategoryConfig(client)` reads the signed-in user's categories with designs, active rule and saved rates (RLS limits rows
to the user), caches the raw rows in MMKV, and falls back to the cache on a network error. `buildConfig` validates each rule;
a category with no, several or an invalid active rule is reported in `invalid` and **not offered**.
`calculateCategory(category, items, rates?)` runs one category. Pass the quotation's saved rates to re-run a historical quotation;
a saved quotation must instead be displayed from its stored results (never recalculated).

## Database (`supabase/migrations`)

| Migration | Content |
|---|---|
| `..120000_core_schema.sql` | Tables, constraints, indexes |
| `..120100_row_level_security.sql` | RLS policies; rule versions immutable (only `is_active` editable); anon revoked |
| `..120200_default_templates_and_provisioning.sql` | Read-only `default_*` templates; `provision_user_defaults()` + sign-up trigger; `next_quotation_number()` |
| `..120300_seed_default_categories.sql` | **Generated** from the rule files: the 11 Excel categories, rules, 22 designs |

Tables (spec names adjusted, see below): `profiles`, `product_categories`, `calculation_rules` (one row per rule version),
`material_rates`, `window_designs`, `customers`, `quotations`, `quotation_groups`, `quotation_items`, plus `default_categories`,
`default_rules`, `default_designs`.

- **One role, per-user data.** Every table has `user_id`; policies are `user_id = auth.uid()`. Child tables use composite foreign
  keys `(parent_id, user_id)`, so a row cannot point at another user's parent even if the client tries.
- **Defaults are cloned at registration** (trigger on `auth.users`). Later changes to the defaults do not alter existing users.
- **Quotations are snapshots.** `quotation_groups` stores the rule key + version, the rates used, **every result cell** and the
  amount; `quotation_items` the item inputs and a design snapshot; `quotations` the customer and business snapshots. Nothing is
  recalculated. Deleting a category or customer keeps the quotation. No PDF is stored.
- **Duplicate submit protection:** `unique (user_id, client_request_id)`.
- **Differences from the suggested table list:** `app_settings` is folded into `profiles`; `calculation_rule_versions` is
  `calculation_rules` (a row per version); `materials`/`category_inputs` are not needed because the rule's parameter cells and
  the fixed length/height/quantity inputs already define them (`material_rates` holds the values); `quotation_materials` and
  `quotation_cutting_details` are derived from the stored `results` of each group.

Tests: `npm run test:db` runs the migrations on an embedded Postgres (PGlite, no Docker) with a stub of Supabase's `auth`
schema, and checks provisioning, RLS isolation, immutability, constraints and cascades. **It is not a real Supabase instance**;
the migrations are applied to the hosted project (see `docs/build-and-release.md` for how to push new ones).

## Adding a category or changing rules

- New category that uses supported operations: insert a `product_categories` row, a `calculation_rules` row (version 1, active),
  `material_rates` rows for its parameters and `window_designs`. No app release is needed. There is no in-app screen for adding or editing categories or formulas: today this is done in the Supabase SQL editor or a migration (an in-app editor would be a new, separately approved feature). Rates are editable in the app (Rates tab).
- Changing a formula: insert a new `calculation_rules` row with `version + 1`, make it active (deactivate the old one in the same
  transaction). Saved quotations keep the old version's stored results.
- A new kind of operation (a function other than `IF`, `CEILING`, `SUM`) needs a code change in `parser.ts`/`evaluate.ts` with tests.
- Regenerating from the workbook: `tools/excel-seed/export_rules.py` then `generate_seed_sql.py`.

## Approved changes after Phase 3 review (2026-12-18)

1. **I-21 corrected** on SLIM 29 MM and 42 MM GULF (rule version 2); original behaviour kept documented and tested:
   `docs/excel-corrections.md`.
2. **PDF pricing = Option C:** no per-item prices; show category total and rate (Phase 5). `docs/per-item-pricing-check.md`.
3. **Block item limits.** Each rule block has `maxItems` (data in the rule; defaults to its row count; validated 1..rows).
   `canAddItem()` blocks adding beyond the limit (message `validation.blockLimitReached`, English and Gujarati, with `{{limit}}` and
   `{{block}}`); `canCompleteItems()` blocks completing a quotation that has more items than the limit
   (`validation.completeBlockedOverLimit`). The database also refuses an item without a priced sheet row (`sheet_row` is NOT NULL),
   so overflow items can never be saved. To change a limit, publish a new rule version: lowering needs only `maxItems`; raising it
   above the number of Excel rows needs additional formula rows in that rule version (the limit cannot exceed rows, because such an item
   would not be priced). Nothing is hardcoded in UI code. The UI for this is built in Phase 4/5 using these functions.

## Known limits

- A block has a fixed number of rows (Excel's) and `maxItems` can never exceed them; `placeItems` still reports `overflow` as a safety net.
- Item length/height/quantity limits are not enforced by the engine (Excel accepts anything); the UI will validate sensible ranges.
- Negative or tiny sizes calculate like Excel (I-16), including negative cuts.
