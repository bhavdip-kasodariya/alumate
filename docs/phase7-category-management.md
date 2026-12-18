# Phase 7 – Manage categories and designs (in the app)

Status 2026-12-18: built, unit-tested, migration applied to the hosted database, and confirmed working on the Samsung phone by the owner. Awaiting formal approval.

## What the user can do (Settings > Manage categories)

- See every category, including hidden ones (marked "Hidden"); move a category up or down (order is saved immediately).
- Open a category: change its English and Gujarati names, show or hide it, and for each of its designs change the names,
  show or hide, and reorder.
- **Add category** = copy an existing category (same formulas, rates and designs), then rename it. Copying runs in one database
  transaction (`duplicate_category`), so a failure never leaves a half-made category.
- Delete a category (confirmation first). Its designs and rates go with it. **Saved quotations are not affected** because they keep
  their own snapshot (this was already the design, and is covered by a database test).

## What it deliberately does not do

- **No formula editing.** Formulas are copied byte for byte, so a copy of an Excel category calculates exactly like the original and
  no Excel logic can be changed from the app. Editing formulas would be a separate, separately approved feature.
- No adding of new designs or new input fields inside a category (a design is tied to a block of the formula sheet).
- Rates are still edited in the Rates tab (a copied category starts with the source's rates).

## How it works

- `supabase/migrations/20261218150000_duplicate_category.sql`: `duplicate_category(source, name, name_gu)`; runs as the caller
  (row level security still applies, so a user cannot copy another user's category); explicit grant to `authenticated`.
- `src/features/categories/manage/`: `manageApi.ts` (list all, save, reorder, copy, delete, refresh config), `manageLogic.ts`
  (name validation, move, numbering).
- Screens: `ManageCategoriesScreen`, `CategoryEditScreen` (edit mode, or add mode when opened without a category id).
- After any change the cached category copy is dropped and the categories are reloaded, so the Home, Categories and Rates screens
  update at once. Hidden categories and designs disappear from calculation screens (the existing `is_active` filters).

## A bug this feature would have exposed (fixed)

`buildGroups` only priced categories that are currently shown, so items entered in a category that was then hidden or deleted
would have **silently dropped out of the quotation total**. It now refuses with a clear message
("Some items belong to a category or design that is hidden or deleted...") in English and Gujarati. Saved quotations are not
affected: they can still be opened and printed, and Duplicate/Edit is simply unavailable if a category they use is gone (existing
behaviour).

## Tests

`tests/unit/features/manageLogic.test.ts`, `manageApi.test.ts`, `manageScreens.test.tsx`, additions to
`tests/unit/quotation/quotation.test.ts`, and a `duplicate_category` group in `tests/db/migrations.test.mjs` (copy contents,
ordering, source untouched, another user's category refused, anonymous refused, delete keeps nothing orphaned).

## Please confirm

1. Hidden categories also hide their designs from calculation (they do).
2. A user can hide or delete every category (the app then shows its "no categories" empty state).
3. Gujarati strings for this feature are my drafts.
