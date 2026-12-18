# UX redesign – review and plan

**Approved 2026-12-18** (merge Quick calculation, move Rates into Settings, start with Phase A).
**Phase A: approved (works on the owner's phone).** **Phase B: approved (works on the owner's phone).** **Phase C: approved (works on the owner's phone).** **Phase D: built, unit-tested, being tried on the phone.**

Basis: I read every main screen's code and used the screens I saw on the phone (login, home, quotation detail, delete dialog). I have
not watched a real first-time user, so the problems below are what the screens show, not test results. No formula, rate or
business rule changes in any phase.

## 1. What is wrong today

**The way to a first quotation is long and spread over unrelated screens.**
Home → Categories → Designs → Measurements → Summary → Quotation review → Quotation detail → PDF preview. That is 8 screens, and the
user must pick a category *before* seeing any picture of a window.

| # | Problem | Where |
|---|---|---|
| 1 | Two start buttons, "Quick calculation" and "New quotation", on the same screen; users cannot tell the difference | Home |
| 2 | Home shows hero card, button, full category list, recent quotations and a customers card: too much, and the category list repeats the Categories screen | Home |
| 3 | Categories are plain text rows ("R 40", "60 MM"); no picture, so they mean nothing to someone choosing a *window* | Categories |
| 4 | Measurements screen mixes the form, the "Items added" list, a limit counter and two big buttons; the window picture is not the main thing on screen | Measurements |
| 5 | The summary is **per category**; a quotation with items from two categories has no single place to see everything until the last review screen | Summary / Review |
| 6 | The summary leads with technical content: cost breakdown (both PROFIT lines, ALUMINIUM, GLASS...), cut lists, weights. Useful for the owner, overwhelming in the middle of a quote | Summary |
| 7 | "Save draft" and "Complete" are two buttons with a freezing confirmation; the words are unclear | Quotation review |
| 8 | After completing, the user lands on a detail page and must find "View PDF" and then the small download/share icons (icon-only, no labels) | Detail, PDF preview |
| 9 | Choosing a customer is a separate screen, and adding a new one is another screen after that | Customer picker |
| 10 | **Rates** is a main tab. It is an advanced, occasional task, but it sits next to Home and Quotations | Tab bar |
| 11 | Settings is a flat list mixing account, business, categories, language and PDF language | Settings |
| 12 | Wording is technical: "Billed area", "Rate per sq.ft", "Cost breakdown", "Items added", "Draft / Completed" | Everywhere |
| 13 | Little guidance: few placeholders, no examples, errors are correct but terse | Forms |

## 2. Proposed screen structure

**Bottom tabs: 4 instead of 5.** Home · Quotations · Customers · Settings. *Rates* moves into Settings (and gets a shortcut on Home).

**One main flow, 5 steps, one screen each:**

```
Home ──► 1 What are you quoting? ──► 2 Pick the design ──► 3 Enter size ──► 4 YOUR QUOTATION ──► 5 Customer & finish
          (tiles with pictures)       (big pictures)        (picture + 2       (the hub: all items,      (pick or add customer,
                                                              fields + qty)      total, "+ Add more")       Save / Get PDF)
                                                                  ▲                  │
                                                                  └── "+ Add another" ┘
```

1. **Home** – one big "New quotation" button; below it the last 3 quotations (tap to open) and small shortcuts: Customers, Update rates.
   Nothing else.
2. **Choose type** – a 2-column grid of tiles: a small window picture plus the category name (names come from the database, so new
   categories appear automatically).
3. **Choose design** – large pictures of each design, one tap to select (already close to this; made bigger and clearer).
4. **Enter size** – the picture of the chosen design at the top, then only: Width, Height, Quantity (quantity starts at 1, with − / +
   buttons). One primary button: **Add to quotation**. The limit message appears only when the limit is reached.
5. **Your quotation (new hub)** – the whole quotation in one place: each item as a small picture + size + quantity with edit and
   delete; the category subtotal; the grand total; **+ Add another window or door**; **Next**. A "Details" link per category opens
   today's summary (cost breakdown, cutting sizes, weights) for owners who want it. It is no longer in the main path.
6. **Customer & finish** – search or pick a customer, or add one *on the same screen*; then two clear buttons: **Save for later** and
   **Finish and get PDF**. After finishing: a success screen with big buttons **Share**, **Download**, **View**, **New quotation**
   (with text labels, not just icons).

**Quick calculation** stays, but it is the same flow: it ends at step 4 with "Done" and no customer needed. One flow to learn.

**Settings, grouped:** Prices (Rates) · My business (name, address, terms, quotation prefix) · Products (Manage categories, marked
"Advanced") · Account (profile, password, log out) · Language (app, PDF).

## 3. Wording (examples; Gujarati reviewed by a native speaker later)

| Now | Proposed |
|---|---|
| Billed area | Area charged |
| Cost breakdown | Cost details (in "Details") |
| Items added | Your windows and doors |
| Draft / Completed | Saved for later / Final |
| Complete quotation | Finish and get PDF |
| Add another design | + Add another window or door |

Placeholders and hints: "Width in inches, e.g. 48", "Height in inches, e.g. 60"; errors say what to do ("Enter a width between 1 and 1000
inches").

## 4. Rules I will keep

- Amounts per category stay exactly as the Excel sheet prices them (flat charges once per sheet), so the hub shows **category
  subtotals**, not per-item prices (your Option C). The grand total equals today's total to the paisa.
- No formula, rate, rounding or limit logic is touched; the calculation tests stay as the safety net and must keep passing.
- Everything that exists today stays reachable (Details, rates, cutting sizes, drafts, duplicate, edit, categories, profile).
- Same components, theme and icons; new components only where something truly new is needed (design tile, quantity stepper, item row).
- English and Gujarati both checked for text that does not fit.

## 5. Phases (each tested on your phone before the next; I stop after each for your approval)

| Phase | Content | Risk |
|---|---|---|
| **A. Core flow** | Type tiles with pictures; larger design pictures; simplified size screen (stepper, one primary button); the new "Your quotation" hub; summary moved behind "Details" | Highest: touches the flow; calculation untouched |
| **B. Finish** | Customer pick/add on one screen; "Save for later" / "Finish and get PDF"; success screen with labelled Share / Download / View | Medium |
| **C. Home, tabs, Settings** | New Home; 4 tabs; Rates under Settings with a Home shortcut; grouped Settings | Low |
| **D. Polish** | Wording pass, placeholders, friendlier errors, empty-state guidance, touch sizes, Gujarati fit, final phone test | Low |

## 6. Decisions I need from you

1. **Quick calculation:** merge into the single flow (recommended), or keep it as a separate path?
2. **Rates tab:** move into Settings with a Home shortcut (recommended), or keep as a tab?
3. **Wording:** "Saved for later / Final" instead of "Draft / Completed" (recommended). OK?
4. **Order:** start with Phase A (recommended)?

## 7. What I am not proposing

First-run tutorials or videos (extra to build and maintain), new features, or any change to prices, formulas or the PDF content.

## Phase A – what was built

- **Category tiles** with the picture of the category's first design (2 columns); design pictures larger.
- **Size screen**: big picture, Width, Height, quantity starting at **1** with More/Fewer buttons, one button **Add to quotation**
  (replaces the screen, so Back returns to the design list). Examples as placeholders. The block-limit message appears only when the
  limit is reached. Editing an item re-opens this screen with its values (**Save changes**).
- **Your quotation** (new, `YourQuotationScreen`): all items of all categories with pictures, edit and delete, category totals,
  grand total in the footer, **Add another window or door** (returns to the category list), **Next** (to the existing customer/save
  review, reworked in Phase B). Totals come from the same `buildGroups` used when saving, so they are identical.
- **Details** (old summary): now reached from "See cost and cutting details" under each category; no longer in the main path. The
  duplicate "Start over" button there is gone (items are deleted from Your quotation).
- Quick calculation and New quotation still both start at Categories until Phase C merges them on Home.
- Tests: `tests/unit/features/quotationFlow.test.tsx`; calculation and Excel parity tests unchanged and passing.

## Phase B – what was built

- **Customer and finish** (the old review screen, simplified): a total card, then the customer. **Type the name (and phone) right
  there**, or tap "Choose a saved customer". A typed customer is also saved to the Customers list (once; the id is kept if the save
  has to be retried). Notes, terms and PDF language are hidden under "More options".
- Two buttons with plain words: **Save for later** (no customer needed) and **Finish and get PDF** (needs a customer name; the error
  shows next to the field). Finishing asks one confirmation, in simpler words.
- **Done screen** (new): a clear confirmation with number, customer and total. Finished: big labelled buttons **Share PDF**,
  **Download PDF**, **View PDF**, then New quotation / Go to Home. Saved for later: "Go to my quotations". The PDF is built on the
  phone from the saved data and the temporary file is removed afterwards (nothing is uploaded).
- After saving, the working items are cleared, so the next quotation starts empty (a saved-for-later quotation reopens from the list).
- **PDF preview**: Share and Download are now labelled buttons at the bottom instead of two small icons.
- Wording: Draft -> **Saved for later**, Completed -> **Final**, Complete quotation -> **Finish and get PDF** (English and Gujarati).
- Tests: `tests/unit/features/finishFlow.test.tsx`. Money logic, saving rules and the database are unchanged.

## Phase C – what was built

- **Home** (simplified): one big **New quotation** button, the last 3 quotations (tap to open, **View all** goes to the Quotations tab),
  and two shortcuts: **Customers** and **Update rates**. The separate "Quick calculation" card and the repeated category list are gone.
- **Quick calculation is merged into the one flow.** There is one start button; a quotation that is only a calculation simply stops at
  **Your quotation** (the total is there) and never needs a customer. Nothing was removed: "Next" still leads to Customer and finish.
- **4 bottom tabs:** Home, Quotations, Customers, Settings. **Rates** is now a normal screen (with a Back button) opened from
  Settings > Prices or the Home shortcut. Its content and the per-category rates screen are unchanged.
- **Settings, grouped:** Prices (Material rates) | My business | Products (Manage categories, marked *Advanced*) | Account (email,
  profile and password, log out) | Language (app language and quotation PDF language).
- Removed strings no longer used (`tabs.rates`, `home.title/placeholder/categories/quickCalculation*`); new English and Gujarati
  strings for the groups and Home. Gujarati wording is my draft and needs a native review.
- Tests: `tests/unit/features/homeSettings.test.tsx` (13 tests). Calculation, saving and database code unchanged.

## Phase D – what was built

- **One set of words everywhere (English and Gujarati):** the list filters now read *Saved for later* / *Final* like the badges;
  *Edit draft* -> **Continue editing**; *Duplicate* -> **Make a copy**; "billed/billing area" -> **Area charged**;
  *Cost breakdown* -> **Cost details**; the "frozen" notice and the copy message use plain words; the Excel mention is gone from the
  amounts note. (The PDF text is unchanged on purpose.)
- **Friendlier errors:** a wrong size says *Enter a size between 1 and 1000 inches*, a wrong quantity says *Enter a quantity between 1
  and 9999* (the limits come from `MEASUREMENT_LIMITS`, not typed in text); an empty required field says *Please fill this in*.
- **Empty screens tell you what to do:** Quotations, Customers and Home explain how to add the first one (the floating button below
  is the action).
- **Buttons no longer cut long text:** a long (for example Gujarati) button label wraps onto a second line.
- **Cleanup:** removed 22 strings that no screen uses any more (old Quick-calculation texts and placeholders).
- Touch sizes checked: icon buttons and fields are 48 px, small buttons 40 px plus a 4 px extra tap area (48 px), buttons 52 px.
- Tests: wording and error checks in `homeSettings.test.tsx`; two older tests updated to the new messages.
- Not done: I cannot tap the phone, so the Gujarati text fit on every screen still needs your eyes (see the checklist in the hand-off).

## Add buttons moved to a floating button

- Quotations and Customers: the small "+" in the top header is replaced by a **floating button at the bottom right** that stays in
  place while the list scrolls, with a text label (**New quotation** / **Add customer**). New reusable component `AppFab`; the
  lists keep extra space at the bottom so the last row is never hidden behind it. Same actions as before.

## Settings redesigned (visual reference: the owner's settings mock-up)

The reference picture was used for look and layout only. The app's own settings stay: nothing from the picture that the app does
not have (appearance, offline sync, notifications, two-factor, search, a "PRO" badge) was added.

- **User card on top:** round picture (the **business logo** if one is set, otherwise initials), name, e-mail, a pencil button, and
  the words "Profile and password". The whole card opens Profile. With no name saved yet it says "Add your name".
- **Grouped rows** (new reusable `AppListGroup` / `AppListRow`: icon, label, short hint, current value, chevron): Prices > Material
  rates; My business > Business & quotation settings; Products > Manage categories (marked *Advanced*); Language > App language and
  Quotation PDF language. The two language rows show the current language and open a short list to change it.
- **Log out:** a soft red full-width button at the bottom (new `dangerSoft` button style). It still asks "Log out?" first.
- Strings: added `settings.addName`; removed `settings.groupAccount` and `settings.signedInAs`. Added `AppAvatar`, `BusinessIcon`,
  `LogoutIcon`. Tests: `homeSettings.test.tsx` (rewritten Settings group), `listAndAvatar.test.tsx`.
- Checked on the owner's phone: card, all four groups, language list and the Log out button.

## Profile screen in the Settings style (2026-12-18)

- A user card on top (larger avatar: business logo or initials, name, e-mail), then two titled sections: **Account** (read-only e-mail, name, Save) and **Change password**.
- New shared `AppSection` (muted heading + content); Settings now uses it too instead of its private `Group`.
- Behaviour, labels, validation and messages are unchanged. Checked on the Samsung phone (English); Gujarati and iOS not checked.
