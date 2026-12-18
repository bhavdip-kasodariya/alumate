# Phase 4 – Core UI

Status: built and unit-tested. **Not run on a device or simulator** (owner instruction), and not tested
against the live Supabase project (anon key not yet provided).

## Screen flow

```
Splash -> (signed out) Login <-> Register, Forgot password
       -> (signed in)  Main tabs: Home | Quotations* | Customers* | Rates | Settings
Home / Quick calculation -> Categories -> Designs -> Measurements -> Summary
Rates -> Category rates (edit one category's rates)
Settings -> account (log out), language, PDF language
```
`*` placeholders until Phase 5.

## What each part does

| Area | Files | Notes |
|---|---|---|
| Auth | `features/auth/*`, `store/authStore.ts` | Email + password. Server errors are mapped to translated messages (`authErrors.ts`), never shown raw. |
| Config loading | `store/configStore.ts`, `AppProviders` | Loads on sign-in, resets on sign-out. Falls back to the cached copy when offline (a notice is shown). |
| Categories / designs | `features/categories/*` | Everything comes from the database. Designs are drawn by one parametric SVG (`components/illustrations`). |
| Measurements | `features/calculator/screens/MeasurementsScreen.tsx` | Width, height, quantity. Item limit comes from `rule.blocks[].maxItems` (`canAddItem`); message in English and Gujarati. |
| Summary | `buildSummary.ts`, `SummaryScreen.tsx` | Shows the sheet's own result cells, no extra maths or rounding. |
| Rates | `features/materials/*` | One input per sheet parameter. Saved per rate; saved quotations are never touched. |
| Settings | `SettingsScreen.tsx` | Log out (with confirmation), language, PDF language. |

## How the summary is derived
The rule JSON carries `summary` metadata exported from the workbook (`tools/excel-seed/export_rules.py`):
the cells to show as cost lines (ALUM, GLASS, COATING, ACCESSORIES, LABOUR, PROFIT, margin) and the weight cell.
`buildSummary` runs the engine and reads those cells. Cut lists are the item's own row, using the sheet's column headings.

## Assumptions and things to review
1. **Measurement limits (1–1000 in, quantity 1–9999) are my assumption**, not from Excel (`constants/measurement.ts`).
2. Cost-line labels are the sheet's own text. Only the common ones are translated; the rest, and cut-list column
   headings, are shown as written in Excel.
3. Both PROFIT lines are shown, as Excel has them (issue I-01, double profit). "HIREN MARGIN" is displayed as "Margin".
4. VADRAJ FIX has no weight cell in the workbook, so no weight is shown for it.
5. The rates screen is a flat list per category (no Aluminium/Glass/Coating grouping, as the sheet has none).
6. Password-reset e-mail links need a redirect / deep link configured in Supabase (not set up).
7. Gujarati strings are drafts and need a native review.
8. Recent quotations on the dashboard is an empty-state placeholder until Phase 5.

## Bug found by the new tests
`signUp` always reported "confirm your e-mail" because it read the session one level too high. Fixed and covered by a test.

## Tests added (Phase 4)
`tests/unit/features/`: auth validation and error mapping, auth store actions (mocked Supabase), measurement
validation, rates form, calculator store (limit enforced for every category and design), config store
(load, save rate success/failure/wrong row count), `buildSummary` for all 11 categories, and screen renders
(limit message in en and gu, summary, rates, login).
