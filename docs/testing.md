# Testing

## Automated (run before every release)

```sh
npx tsc --noEmit                      # strict TypeScript
npx eslint . --ext .ts,.tsx,.js,.mjs  # 0 errors expected (a few known warnings)
npx jest                              # unit + Excel parity
npm run test:db                       # migrations + RLS on embedded Postgres (no Docker)
npx jest --coverage                   # coverage report
```

| Area | Where | What it proves |
|---|---|---|
| Excel parity | `tests/unit/calculation/excelParity.test.ts`, fixtures in `tests/fixtures/excel*` | For all 11 sheets, 8 input sets each (104 cases incl. the approved I-21 correction), the engine reproduces **every formula cell** that LibreOffice computed from a copy of the workbook. With the correction undone it reproduces the original Excel. |
| Engine | `tests/unit/calculation/engine.test.ts` | Parser, evaluator, Excel error values, circular and unsupported formulas rejected. |
| Quotations | `tests/unit/quotation/*` | Grouping, overflow block, frozen snapshots, exact amounts through save/restore, PDF HTML (English/Gujarati, no per-item prices, no cost/profit), PDF service (share/download/fallback). |
| Data layer | `tests/unit/features/dataApi.test.ts` | Paging, search, filters, error propagation for customers and quotations. |
| UI logic | `tests/unit/features/*` | Auth, stores, measurement validation, summary, rates form, screens. |
| Database | `tests/db/migrations.test.mjs` | Provisioning, RLS isolation between users, immutability of rule versions, grants, `save_quotation` (atomic, idempotent, completed quotations frozen). It is **not** a real Supabase instance. |

Fixtures are regenerated from a *copy* of the workbook (never the original) with `tools/excel-seed/` (needs LibreOffice and a
Python venv with openpyxl); see `tests/fixtures/excel/README.md`.

## Manual device checklist (Android and iOS)

Not automatable here; run on a real phone and a simulator before release.

1. Register → confirm e-mail → log in → log out → log back in. Password reset e-mail.
2. Categories load (all 11); open each design; enter size and quantity; summary amount equals Excel for the same input.
3. Add items until a block's limit: the message appears in English and Gujarati; completing is blocked.
4. Rates tab: change a rate; the next calculation uses it; an already **completed** quotation keeps its old amount.
5. Customers: add, edit, search, delete. Business settings save.
6. Quotation: save draft, edit draft, complete, duplicate, delete, search and filter the list.
7. PDF: preview in English and Gujarati (check Gujarati letters and joined characters), share, download. No individual item prices; no cost or profit.
8. Switch the app language in Settings; restart; it stays.
9. Turn on airplane mode: loading and saving show an error with retry, nothing duplicates after retry.
