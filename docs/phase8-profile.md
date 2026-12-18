# Profile and account (Settings)

Status 2026-12-18: built and unit-tested; being tried on the owner's phone. No database change.

## What changed

- **Settings > Profile and password** (new `ProfileScreen`):
  - your e-mail (read-only: changing a login e-mail needs a confirmation flow that is not built);
  - your name (stored in `profiles.full_name`, as before); it **moved here from Business settings** so it is edited in one place;
  - **Change password**: asks for the current password, the new password and its confirmation (same rules as registration:
    at least 8 characters).
- `authStore.changePassword`: first signs in again with the current password (so a phone left unlocked cannot silently change it),
  then `auth.updateUser({ password })`. A wrong current password changes nothing. Messages are translated; raw server text is never
  shown (new message: new password equals the old one).
- **Screen-reader labels:** `AppFormField` now gives its input the field's label as accessibility label (before, TalkBack announced
  an unnamed text box). This applies to every form in the app. An explicit label on the input still wins.

## Language and PDF language (app preferences)

These stay in Settings and are stored **on the device** (so the login screen can already use the chosen language). The database has
`profiles.language`/`pdf_language` columns that the app does not use; syncing them across devices would mean the account overrides
the login-screen choice, so it was left out. Say if you want it.

## Not built

- **Delete account.** Deleting a user needs the Supabase service-role key, which must never be in the app. It would need a Supabase
  Edge Function. (Required by Google Play only if the app is published with accounts; you are not publishing yet.)
- **Change e-mail**, **password reset by e-mail link** (deferred by owner).

## Tests

`tests/unit/features/authStore.test.ts` (change password: success, wrong current, same/weak new, signed out),
`profileScreen.test.tsx`, `tests/unit/formFieldLabel.test.tsx`.
