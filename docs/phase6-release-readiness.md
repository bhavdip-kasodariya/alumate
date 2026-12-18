# Phase 6 – Testing and release preparation

Status 2026-12-18: automated verification done; items that need a person, a device or your decision are listed below. Nothing here
is claimed beyond what was run.

## Verified (commands run)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npx eslint .` | 0 errors, 5 warnings (bitwise UUID helper, one shadowed name in a DB test) |
| `npx prettier --check` | clean |
| `npx jest` | 24 suites, 451 tests pass |
| `npm run test:db` | 28 pass, 0 fail |
| Excel parity | 104 fixtures, all 11 sheets, every formula cell, original and approved (I-21) |
| `./gradlew assembleRelease` | builds and bundles JS (APK 107 MB with 4 CPU types) |
| Hosted database (read-only) | 12/12 tables have RLS, 37 policies, no anonymous table access, default templates closed, every `SECURITY DEFINER` function pins `search_path` |
| Real-input Excel check (2026-12-18) | DOMAL, 2-track, 10" x 30", qty 10, default rates: Excel copy gives 100 sq.ft, rate 454.8888, amount 45,488.88; the app showed 100.00 sq.ft and Rs 454.89 per sq.ft. Match (screen rounds to 2 decimals; the saved amount is unrounded). Original workbook hash unchanged. |
| Android device (Samsung SM-A236E) | sign-in, categories, customer save, quotation complete, PDF preview and download confirmed by you |

Coverage: engine 94%, configuration 96%, quotation domain 97%; PDF service and data layer now have tests; UI screens are only
lightly covered by unit tests (2% for the quotation screens), so they rely on the manual checklist in `testing.md`.

## Changes in this phase

- `downloadPdf` falls back to the share sheet if copying into Downloads fails (and the cause is logged in development).
- Release signing reads `android/keystore.properties` (git-ignored); falls back to the debug key only when the file is absent.
- Tests for the PDF service and the customer/quotation data layers.
- Docs: index, testing, build and release; stale statements in `phase3-architecture.md` corrected.

## Needs your decision

1. **DEFERRED by owner (2026-12-18): password reset cannot be completed in the app.** The e-mail is sent, but its link opens the Supabase *Site URL* in a browser,
   not the app, so the user cannot set a new password. Fixing it needs: an `alumate://` link scheme on both platforms, a "set new
   password" screen, and adding the redirect URL in Supabase → Authentication → URL Configuration (only you can do that).
   Recommended: build it. This is part of the original "password recovery" requirement.
2. **Code shrinking (R8) is now ON.** The first shrunk build lost its Supabase settings ("App is not configured"); fixed with a
   keep rule for `BuildConfig`. The fixed release build was installed on the Samsung and loads data; the full manual checklist has
   not been run on it yet. APK 107 MB -> 99 MB.
3. **No in-app screen to add or edit categories or formulas.** The data model supports it; today it is done in Supabase. Rates are
   editable in the app. An editor would be a new feature needing your approval.

## Not done (needs a person or hardware)

- **iOS** has not been rebuilt or run since Phase 5 added native libraries (PDF, share, file access).
- **Gujarati text** (screens and PDF) is my draft translation and has not been reviewed by a native speaker or checked visually on a device.
- Manual checklist items in `testing.md` not yet reported: share to WhatsApp/e-mail, edit and duplicate, delete, offline/airplane mode,
  amount comparison against Excel for one real input.
- No performance profiling has been done; lists use `FlatList` with paging (20 per page) and the engine runs in-memory.
- `npm audit` (production): 3 moderate advisories, all through `react-native-svg` → `css-select` → `css-what`. They concern parsing
  untrusted CSS/SVG strings, which the app never does (icons and illustrations are built in code). The only fix offered is a
  breaking downgrade, so it is left alone.
- Measurement limits (1–1000 in, quantity 1–9999) are my assumption; please confirm.
- A harmless trigger function (`set_updated_at`) is executable by the public role; it cannot be called directly. Fixing it needs a
  production migration, so it is left unless you want it.
