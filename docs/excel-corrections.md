# Approved corrections to the Excel logic

Policy: the engine reproduces the original workbook exactly (`docs/reference/Window-cotashin.original.xlsx`, never modified).
The only exceptions are the corrections listed here, each approved in writing by the product owner. Any other change needs a new approval.

## I-21 - 3 TRACK totals skipped the 11th row (SLIM 29 MM V VENTO, 42 MM GULF SERIES)

Approved: 2026-12-18.

| | Original Excel | Updated calculation |
|---|---|---|
| Cells | `E37 .. V37` (12 cells that sum a column; `D37` was already correct) | the same 12 cells |
| Formula | `=SUM(E26:E35)` | `=SUM(E26:E36)` |
| Effect | An item in row 36 was counted as a window but not billed | All 11 rows are billed |
| Rule version | 1 | 2 |

Cells changed on each sheet: `E37, F37, G37, H37, I37, J37, O37, P37, Q37, R37, U37, V37` (the rule files list every cell with its
original and updated formula under `corrections`).

How both behaviours are kept and tested:
- `tools/excel-seed/corrections.py` is the only place that defines corrections. It is applied to **copies** (the exported rules and
  the recalculated fixtures); the original workbook file is untouched (SHA-256 `0854fc3c...`).
- `tests/fixtures/excel/` = expected values of the **original** workbook. `tests/fixtures/excel-approved/` = expected values of a
  workbook copy with the corrections applied (SLIM and 42 MM only), recalculated by LibreOffice.
- `tests/unit/calculation/excelParity.test.ts` checks the shipped rules against the approved fixtures **and** checks that
  the rules with their corrections undone reproduce the original fixtures. It also asserts that exactly these 12 cells per sheet differ
  from the original and nothing else.
- All other 9 sheets, and every other cell on these two sheets, are unchanged.

The mapping documents under `docs/excel-mapping/` describe the **original** workbook and are not regenerated.

## Regenerating

    python3 tools/excel-seed/export_rules.py docs/reference/Window-cotashin.original.xlsx supabase/seed/rules
    python3 tools/excel-seed/generate_seed_sql.py supabase/seed/rules supabase/migrations/20261218120300_seed_default_categories.sql
    python3 tools/excel-seed/generate_fixtures.py docs/reference/Window-cotashin.original.xlsx tests/fixtures/excel-approved --corrected
