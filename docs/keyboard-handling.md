# Keyboard handling in forms

**Problem (reported by the owner):** on form screens the keyboard covered the fields near the bottom, the form did not scroll to the
field, and it could not be scrolled by hand while the keyboard was open.

**Cause:** the app draws edge to edge (`edgeToEdgeEnabled=true`, target SDK 37), so Android no longer resizes the window when the
keyboard opens, and `AppScreen` only avoided the keyboard on iOS.

## The fix (one place, used by every screen)

| Piece | What it does |
|---|---|
| `AppKeyboardAvoider` | Lifts its content above the keyboard with `padding` on **both** platforms. Used by `AppScreen`, `AppModal` and `AppBottomSheet`. The footer button of a screen is inside it, so **Save / Next buttons stay visible above the keyboard**. |
| `KeyboardAwareScrollView` | The one scroll view for forms (used by `AppScreen scroll` and the bottom sheet). Scrolls the focused field into view when the keyboard opens **and** when focus moves to another field; the form stays scrollable by hand; tapping empty space closes the keyboard (`keyboardShouldPersistTaps="handled"`); on iOS dragging down closes it (`interactive`), on Android the keyboard stays open while scrolling. |
| `AppTextInput` | Tells the screen when it gets focus (`useEnsureInputVisible`). Outside a form (a dialog, a plain list) this does nothing. |

Every form screen (login, register, forgot password, customer, quotation finish, business, profile, rates, category edit, size
screen) already used `AppScreen` and `AppTextInput`, so none needed its own change. New forms get the behaviour automatically.

## How the scroll amount is decided

`scrollTargetFor` (tested on its own): the field must be fully inside the visible part of the form with a 24 px margin; if it is
hidden it scrolls just enough, never above the start of the form, and a field taller than the visible area is aligned to its top. It
waits 120 ms after the keyboard opens so the resized layout has settled (no jump, no flicker).

## Checked on the owner's Samsung (Android, release build)

- Profile > Change password: tapping the lowest field scrolled the form so the field is above the keyboard; scrolling by hand with the
  keyboard open works and the "Change password" button can be reached; tapping empty space closes the keyboard and the layout returns
  with no leftover gap.
- Business settings: tapping the last field (multiline terms) shows it directly above the pinned **Save** button, which sits right
  above the keyboard.

## Not checked

- **iOS** (no iOS build since Phase 5). The same code path is the long-established iOS behaviour (`padding` plus
  `interactive` dismiss), but it has not been run.
- A text field inside a dialog or bottom sheet: the container lifts above the keyboard, but no screen has such a field today.

## Tests

`tests/unit/components/keyboard.test.tsx`: scroll-amount rules, the measuring helper, `padding` on Android and iOS, the footer inside
the avoiding area, dialogs and bottom sheets, scroll props per platform, focus notification from `AppTextInput`.
