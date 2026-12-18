# Excel issues and quirks register

Source: `docs/reference/Window-cotashin.original.xlsx` (SHA-256 `0854fc3ce60e3461ee28b4f7348fa9999f752d59e4a99805fa442673a3557898`, byte-identical to the file received).
Row-level evidence is in the generated files under `docs/excel-mapping/`.

## Policy (decided by the product owner)

- **Every item below is reproduced exactly** by the calculation engine, as Excel computes it today.
- Nothing here is corrected, optimised or "improved" until the product owner gives written instructions.
- Each reproduced quirk will carry an `excel_quirk` tag with its ID in the rule configuration, so a future
  change is a configuration edit with its own version, never a code change.
- "Status" stays **Open - reproduce as-is** until the owner decides.

Severity reflects the effect on a quotation amount: **High** changes totals in normal use, **Medium** changes totals in
some cases, **Low** is cosmetic or has no numeric effect today.

---

## A. Profit

### I-01 Profit is added twice (all sheets) - High

Every sheet has a profit rate in a header cell near the top and a second profit line in the cost table. The quotation total adds both.

| Sheet | Header profit (rate cell -> amount cell) | Cost-table profit | Total formula |
|---|---|---|---|
| DOMAL | AL2 = 50 -> AM2 `=F52*AL2` | AL58 = 40 -> AM58 | K62 `=AM2+SUM(AM58:AM63)` |
| DOMAL MOSQUITO | AH2 = 60 -> AI2 | AG55 = 50 -> AH55 | E59 `=AI2+SUM(AH55:AH60)` |
| R 40 | AM1 = 60 -> AN1 | AM48 = 50 -> AN48 | K36 `=AN1+AN54` |
| 60 MM | AI1 = 0 -> AJ1 | AI54 = blank -> AJ54 | AJ60 `=AJ1+AJ54+...` |
| 60 MM MOSQUITO | AL1 = 50 -> AM1 | AH46 = 30 -> AI46 | J42 `=AM1+SUM(AI46:AI51)` |
| 38 MM | AN1 = 30 -> AO1 | AN60 = 30 -> AO60 | J57 `=AO1+SUM(AO60:AO65)` |
| SLIM 29 MM | AD2 = 60 -> AE2 | AD43 = 60 -> AE43 | AE49 `=SUM(AE43:AE48)+AE2` |
| 42 MM GULF | AD2 = 115 -> AE2 | AD43 = 40 -> AE43 | AE49 `=SUM(AE43:AE48)+AE2` |
| 3x1 DOOR | AG59 = 0 -> AH59 | AG10 = 50 -> AH10 | AH12 `=SUM(AH5:AH10)+AH59` |
| 2 X 1 DOOR | AG60 = 0 -> AH60 | AG10 = 50 -> AH10 | AH12 `=SUM(AH5:AH10)+AH60` |
| VADRAJ FIX | none | none | uses a flat 5% margin instead (I-16) |

Evidence: in the original file 38 MM total `J57 = 2103.275...` includes the 300 profit twice (300 + 300 + other costs).
Related: in 60 MM the second profit rate cell `AI54` is blank, so that sheet currently adds 0 for it.

---

## B. Missing or position-dependent formulas

The calculation depends on the row an item sits in, not only on its values. The engine therefore needs an `item_position`
variable (decision A in the Phase 1 plan) and, for the first two entries, the sheet's row capacity.

### I-02 DOMAL: rubber formulas are missing on some rows - High
- 3 TRACK block: column R (rubber) has a formula on rows 26-31 only; rows 32-35 are empty.
- 4 TRACK block: column R has a formula on row 41 only; rows 42-49 are empty.
- Effect: items in those positions get no rubber. `R36`/`R50` feed rubber cost `E75`, so the cost is understated.

### I-03 R 40: the double-openable block mostly uses single-openable formulas - High
- DOUBLE OPENABLE rows 19-28: only row 19 uses double-sash formulas
  (`F=(B-1.75)/2`, `J=D*2`, `R=((B-1.75)/2)*D*4`, `S=(C-1.5)*D*4`).
- Rows 20-28 use the single-sash forms (`F=B-1.5`, `J=D`, `R=(B-1.5)*D`, `S=(C-1.5)*D`).
- Effect: a double-openable window entered on rows 2-10 is calculated as a single sash.

### I-04 R 40: mullion column W is offset by one row and reads the TOTAL row - High
- `W18 = (C19-2)*D19`, `W19 = (C20-2)*D20` ... `W28 = (C29-2)*D29`. Each cell reads the next row.
- `W28` reads row 29, the TOTAL row, where `C29` is empty and `D29 = SUM(D19:D28)`.
- Effect (verified with a generated fixture): mullion total is reduced by `2 x total double-openable quantity`.
  Example: aligned sum 279, Excel result 269 = 279 - 2 x 5.

### I-05 Door sheets (3x1 and 2x1): row 1 differs from rows 2-15 - High
- 3x1: `H4 = F-5.5`, `I4 = G` (not multiplied by quantity), but rows 5-18 use `H = (F-5.5)*D`, `I = G*D`.
  Columns J and K then multiply by `D` again on every row, so on rows 5-18 the handle and middle lengths scale with quantity squared.
- 2x1: `H4 = F-4`, `M4 = (C-7)/2`; rows 5-18 use `H = (F-5.5)*D`, `M = (C-10)/2`. The same quantity-squared effect applies.

### I-06 DOMAL MOSQUITO: several columns change between rows - Medium
- Clip quantity `J`: 2 TRACK rows 7-9 use `D*3`, rows 10-21 use `D*2`; 3 TRACK rows 27-33 use `D*5`, rows 34-36 use `D*4`.
- Woolpile `U`: row 7 uses `((G*2)+(((C-2.75)/12)*6))*D`; rows 8-21 use `(G*2)+H`.
- Wrong-row references: `W36 = IF(F34...)` and `X36 = IF(G34...)` read row 34 instead of row 36.

### I-07 DOMAL 4 TRACK: glass minimum cut is 0 instead of 3 - High
- `N41:O49` use `IF(L<=3, 0, ...)`. The 2 TRACK and 3 TRACK blocks use `IF(L<=3, 3, ...)`.
- Effect: a 4-track glass piece of 3" or less contributes 0 sq.ft instead of 3" cut size.

### I-08 DOMAL 4 TRACK row 1 uses a different formula form for the same quantity - Low
- `I41 = ((D-2.75)/12*E)*8`, rows 42-49 use `(((D-2.75)*8)/12)*E`. Mathematically equal; results may differ in the last
  floating-point digits. Parity tests compare with a 1e-9 tolerance.

### I-09 DOMAL track sq.ft totals skip rows - Low (no numeric effect today)
- `T21`/`U21` sum rows 6-15 although the block has rows 6-20. No other cell reads `T21`/`U21`/`T36`/`U36`.
- 4 TRACK serial numbers jump from 7 to 9 (label only).

---

## C. Constants and numbers hidden in formulas

### I-10 Door sheets add fixed per-door amounts not shown as rates - High
- Both doors: aluminium amount `E26 = weight x rate + (total qty x 50)`.
- 3x1 only: coating `G24 = coating + (total qty x 10)`.
- Different values between the two doors for the same lines: labour 350 vs 250 per door, rubber coil length 45 vs 30,
  and 2x1 adds a TRANSPORT line (250) that 3x1 does not have.
- The 2x1 sheet is labelled "3X1 ALUM DOOR" (AE3) and "3 X 1 MIDLE" (A23).

### I-11 VADRAJ FIX: 5% margin typed into a formula, labelled with a person's name - Medium
- `M38 = M37*0.05`, label "HIREN MARGIN". This is an internal margin, never to appear on a customer PDF.
- This sheet has no profit-per-sq.ft input; the 5% margin is its only profit-like line.

### I-12 Rubber coil length differs per sheet and is typed into formulas - Medium
- Rubber cost divides by 25 (DOMAL, DOMAL MOSQUITO, R 40, SLIM, 42 MM), 45 (60 MM, 60 MM MOSQUITO, 38 MM, 3x1), 30 (2x1) or 18 (VADRAJ).
- The engine models it as a per-category parameter.

### I-13 Deduction constants live inside formulas - Low
- For example 0.5, 2.75, 4.125, 1.625, 2.5, 3.75. They will become named, editable parameters
  with the same values; no numeric change.

### I-14 Typed constants where a link is expected - Low
- 60 MM `D80` is typed `350` instead of `=C80`; 38 MM `D78 = C78` is linked. Result is identical today.

---

## D. Rounding and edge-case behaviour (reproduced as Excel does it)

### I-15 Billing-size rounding has a jump and a dead branch - Medium
- Billing size: `IF(B<=3, 0, IF(B<=6, 3, ... CEILING(B,3)))`. A side of 6" or less bills as 3", but 6.01" bills as 9".
  A side of 3" or less bills as 0. The third branch `IF(B<=3, ...)` can never run.
- Glass cut sizes use a different scheme: 3" steps up to 36", then 6" steps; the minimum differs by block (I-07).

### I-16 Undersized inputs produce negative cuts and still calculate - Medium
- Glass width/height are `size - deductions`, so very small sizes go negative (DOMAL 2 TRACK: a width under 8.75").
- DOMAL (2 and 3 TRACK), SLIM/42 MM and VADRAJ clamp the cut with `IF(x<=3, 3, ...)`. Sheets that round with
  `IF(x<=36, CEILING(x,3), CEILING(x,6))` and no clamp (60 MM, 60 MM MOSQUITO, 38 MM, DOMAL MOSQUITO, R 40)
  pass the negative value to `CEILING`.
  Excel's `CEILING` of a negative number with a positive step rounds toward zero (`CEILING(-4.375,3) = -3`);
  these values are stored in the original file.
- The engine reproduces both behaviours. Input validation only warns and does not change a result.

### I-17 Division by zero when no items are entered - Low
- "RATE" cells (total / sq.ft) show `#DIV/0!` on an empty sheet. The app must define what an empty group shows.

### I-18 Minimum billing area is per row, and absent on doors - Medium
- Windows: each row bills at least 10 sq.ft (`IF(x/144<10,10,x/144)*qty`) in most sheets.
  60 MM MOSQUITO has no minimum (`E = (R*S/144)*qty`). Doors: no minimum. R 40: minimum 10.

---

## E. Structure that is not modelled in Excel

### I-19 Coating type tables are display-only - Low
- Each sheet has coat/anodize/15-year rate tables that no formula reads; the cost uses one coating rate per profile.
  The app will not offer a coating-type choice unless the owner asks for it.

### I-20 Units are never labelled - Low (assumption)
- Lengths are inches, areas sq.ft, weights are assumed kg (aluminium rates 382-465 per kg). Currency is assumed INR.

### I-21 SLIM 29 MM and 42 MM GULF: the 3 TRACK block has 11 rows but its totals add only 10 - High - CORRECTED (approved)
- **Original Excel behaviour (kept for reference):** the 3 TRACK block is rows 26-36, but the totals row 37 summed rows 26-35
  for every column except `D37` (`SUM(D26:D36)`): `E37 = SUM(E26:E35)`, `F37`, `G37`, ... `V37` (12 cells per sheet). An item typed
  into the 11th row (row 36) was counted in the quantity (`D37`) but not billed (sq.ft, aluminium, glass, accessories).
- **Updated calculation (approved by the product owner):** the 12 totals now sum rows 26-36, e.g. `E37 = SUM(E26:E36)`.
  Rule version 2 of both sheets. Nothing else changed. Details and the exact cells: `docs/excel-corrections.md`.
- The original behaviour stays reproducible and tested (rule with the correction undone matches the original workbook).

---

## Open items for the product owner

None of these block Phase 2. They are recorded so a change can be requested whenever you choose.

| ID | Question | Current behaviour |
|---|---|---|
| I-01 | Is the double profit intended? | Reproduced |
| I-02, I-03, I-04, I-05, I-06, I-07 | Should these row-position/formula quirks be corrected? | Reproduced |
| I-10, I-11 | Should hidden per-door constants and the 5% margin become visible, editable rates? | Reproduced as constants |
| I-21 | Should the 11th 3 TRACK row on SLIM and 42 MM be billed? | **Decided: yes, corrected** (see docs/excel-corrections.md) |
