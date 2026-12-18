# Business logo on the quotation PDF

**Status:** built and tested; the database change was applied to the live project with the owner's approval and the build is installed on the phone, waiting for the owner's check.

## What the user sees

- **Settings > My business > Business & quotation settings**: a new **Business logo** field at the top of Business information: a
  96 px preview box, **Choose logo** (becomes **Change logo**) and **Remove logo**. A short note says "Press Save to keep this logo"
  until it is saved. The logo is saved together with the other details by the existing Save button.
- **Quotation PDF** (English and Gujarati): the logo is printed at the top left, next to the business name (at most 56 px high and
  120 px wide, never stretched). No logo means the PDF looks exactly as before.
- Wrong pictures get a plain message: not PNG/JPG, too large, or could not be read. Closing the picker changes nothing.

## How it works (decisions, so you can overrule them)

| Decision | Why |
|---|---|
| **Gallery only**, no camera | No permission prompt is needed (Android and iOS use the system photo picker). |
| One new library, `react-native-image-picker` | It also shrinks the picture while picking (max 500 x 500 px, quality 0.8), so no second image library is needed. |
| Stored in the user's profile (`profiles.logo_data`, a small PNG/JPEG data URI, at most 400,000 characters; the app keeps pictures under 300,000) | The logo follows the user to a new phone and needs no storage bucket. Typical logos are 10 to 60 KB. |
| The PDF is still built on the phone and never stored | Unchanged rule. The logo is read from the profile each time a PDF is made. |
| **The logo is not frozen inside each quotation** | Business name and address are copied into each quotation, but a copy of the picture in every quotation would add tens of KB to each. So re-creating an *old* PDF after changing the logo shows the *new* logo. Say if you want it frozen per quotation instead. |
| Only PNG or JPEG data URIs are ever put in the PDF page | Checked in the app, in the PDF builder and by a database constraint, so a bad value can never inject anything into the page. |

## Database change (needs approval before it is applied)

`supabase/migrations/20261218160000_profile_logo.sql` adds one column, `profiles.logo_data text not null default ''`, with a check
constraint (empty, or a PNG/JPEG data URI of at most 400,000 characters). `profiles` already gives `select, update` to signed-in users
at table level and is protected by row policies, so no new grant or policy is needed: each user can only read or change their own
logo. **The new app version reads this column, so the migration must be applied before the new build is installed.** Existing rows get
the empty default, so nothing changes for existing users.

## Android build note

`react-native-image-picker` hard-codes `compileSdkVersion 35`, but React Native's native library needs 36 or later, so the build
failed. `android/build.gradle` now compiles that one library against the app's SDK (37). This does not change what it targets.

## Not done

- iOS: the library needs `pod install` and an iOS build; iOS has not been built since Phase 5.
- Camera capture, cropping, and a logo in the app header (not requested).

## Tests

`tests/unit/features/logo.test.ts` (picker answers, validation, profile lookup), `businessLogo.test.tsx` (the settings screen: choose,
change, remove, errors, saved with the other fields), `pdfHtml.test.ts` (logo printed before the business name; none, or unsafe
values, print nothing), `tests/db/migrations.test.mjs` "profile logo" (default empty, valid values saved and cleared, bad values
rejected, one user cannot see another's logo).
