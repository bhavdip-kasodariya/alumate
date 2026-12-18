# Build and release

## Supabase (database)

```sh
npx supabase login
npx supabase link --project-ref <ref>
npx supabase db push --remote      # applies new files in supabase/migrations
```

Rules for migrations: new files only (never edit an applied one); every new table or function needs explicit `GRANT`s to
`authenticated` (the hosted project does not grant them automatically); run `npm run test:db` first. Never put the
`service_role` key in the app or in `.env`.

## Android

```sh
cd android
./gradlew assembleRelease     # installable APK (all CPU types, ~99 MB)
./gradlew bundleRelease       # Play Store bundle (.aab); the store ships only the phone's CPU type (~40 MB)
```

- **Signing:** create an upload keystore once, keep it and its passwords safe (losing it blocks updates), and create
  `android/keystore.properties` (git-ignored) with `storeFile`, `storePassword`, `keyAlias`, `keyPassword`. Without that file the
  release build is signed with the **debug key: do not publish it**.
- **Version:** raise `versionCode` (every upload) and `versionName` in `android/app/build.gradle`.
- **Code shrinking (R8) is on** for release builds (`enableProguardInReleaseBuilds` in `android/app/build.gradle`). Keep rules are in
  `android/app/proguard-rules.pro`: `BuildConfig` must be kept (react-native-config reads it by reflection; without the rule the
  release app says "App is not configured") and one optional JPEG 2000 class used by the PDF viewer is ignored. If you add a library
  that uses reflection, test a **release** build on a phone, not only the debug build.
- Debug builds only: `adb reverse tcp:8081 tcp:8081` so the phone can reach Metro.

## iOS

```sh
cd ios && pod install && cd ..
npm run ios                    # simulator
```

For a device or the App Store: open `ios/AluMate.xcworkspace` in Xcode, set your Team and bundle identifier under Signing &
Capabilities, raise the version/build number, then Product → Archive → Distribute. Release builds need `.env` filled in
(values are baked in at build time).

## Before releasing

Run everything in `docs/testing.md`, including the manual device checklist, and confirm the open items in the latest phase note.
