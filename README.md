# AluMate – Window & Door Calculator

*Measure. Calculate. Quote.*

React Native (Android + iOS) app for aluminium fabricators. Calculation logic is
defined by the reference workbook `docs/reference/Window-cotashin.original.xlsx`
(never edit that file; see `docs/excel-issues.md` for known quirks that are
reproduced on purpose).

**Status:** Phases 1-6 approved (Phase 6 approved 2026-12-18; open items in `docs/phase6-release-readiness.md`). Full documentation index: `docs/README.md`.

## Requirements

- Node 24, npm
- Xcode + CocoaPods (iOS), JDK 17 + Android SDK (Android)
- A Supabase project (URL + anon key)

## Setup

```sh
npm install
cd ios && pod install && cd ..
cp .env.example .env     # then fill in the values
```

### Environment variables (`.env`, git-ignored)

| Name | Purpose |
|---|---|
| `SUPABASE_URL` | Project URL, e.g. `https://<ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | Public anon/publishable key (safe to ship; protected by RLS) |

**Never put the `service_role` key in this app.** Variables are baked in at
build time by `react-native-config`: rebuild the native app after changing them.
If they are missing the Login screen shows which names are missing (never the values).

## Run

```sh
npm start                 # Metro
npm run ios               # or: npx react-native run-ios --simulator "iPhone 17 Pro"
npm run android
```

## Quality checks

```sh
npx tsc --noEmit
npx eslint . --ext .ts,.tsx,.js
npx jest            # unit tests incl. Excel parity (88 fixtures)
npm run test:db     # migrations + RLS on embedded Postgres (no Docker)
```

## Structure

```
src/
  app/          providers + navigation (React Navigation static API)
  components/   icons (single file), common, forms, feedback, domain
  config/       env reading/validation
  features/     auth, dashboard, quotations, customers, materials, settings, ...
  hooks/        shared hooks
  i18n/         i18next setup + locales/{en,gu}.json (identical key sets)
  services/     supabase client, storage (MMKV + Keychain-keyed encryption)
  store/        Zustand stores (settings, auth)
  theme/        colours, typography, spacing, shadows
  types/ utils/ format helpers (Indian digit grouping, ₹, rounding)
docs/           Excel analysis, issues register, per-sheet mapping, reference workbook
tests/          unit tests + Excel fixtures (tests/fixtures/excel)
tools/excel-seed/  Python tools that generate fixtures/docs from the workbook
```

Import alias: `@/` → `src/`.

## Key design decisions

- **Auth session storage:** Supabase session lives in an AES-256 encrypted MMKV
  instance; the key is generated once and kept in the iOS Keychain / Android Keystore.
- **i18n:** all user-facing text comes from `src/i18n/locales`. Language is
  persisted and never affects numbers or calculations. Gujarati strings are
  drafts and need native review.
- **Fonts:** Montserrat (English) and Noto Sans Gujarati (Gujarati), static
  TTFs in `src/assets/fonts`, linked via `react-native.config.js`. After adding
  fonts run `npx react-native-asset`.
- **Colours:** brand teal `#0D9488` is below AA contrast for text on white, so
  teal text and the secondary button use `secondaryDark` `#0F766E`.
- **Numbers:** Latin digits, Indian grouping (12,34,567.50), rounding half away
  from zero, dates dd/mm/yyyy.

## Dev-only helpers

In `__DEV__` builds the Login screen has a "Preview app" button (skips auth) and
Settings has a "Component showcase" gallery. Neither is included in release builds.

## Known limitations (Phase 2)

- The app has not been run since Phase 2 sign-off (by request); Android emulator launch is still unverified.
- Migrations are tested on an embedded Postgres only; not yet applied to the Supabase project.
- PDF library and Gujarati-in-PDF rendering not yet decided/tested.
- Live Supabase connectivity untested until `SUPABASE_ANON_KEY` is provided.
