# Excel analysis (Phase 1)

Reference workbook: `docs/reference/Window-cotashin.original.xlsx` (never modified).
Per-sheet formulas are generated into `docs/excel-mapping/`. Deviations from "clean" logic are in `docs/excel-issues.md`.

## 1. What a sheet is

Every worksheet is a small quotation for one product category:

1. **Item rows.** One window or door per row, grouped in blocks (for example 2 TRACK / 3 TRACK / 4 TRACK).
   Inputs: length (width) and height in inches, plus quantity.
2. **Block totals.** Sums of item columns.
3. **Grand totals.** Block totals added together.
4. **Cost summary.** Aluminium weight x rate, coating, glass, accessories, labour, profit -> total and "RATE" (total / billing sq.ft).

All 11 sheets are independent (no cross-sheet references, no named ranges, no hidden rows or columns).

## 2. Shared rules (same idea in most sheets)

| Rule | Excel form | Notes |
|---|---|---|
| Billing size | `IF(x<=3, 0, IF(x<=6, 3, CEILING(x,3)))` | Applied to length and height. Jump at 6 (I-15). |
| Billing sq.ft per row | `MAX(10, billingL x billingH / 144) x qty` | 10 sq.ft minimum per row; exceptions in I-18. |
| Glass cut size | `x <= 36: CEILING(x,3)` else `CEILING(x,6)` | Some sheets clamp small values to 3 (or 0 on DOMAL 4 TRACK, I-07). |
| Glass sq.ft | `cutL x cutH x pieces / 144` | Pieces depend on track count and sheet. |
| Profile length (ft) | `(length expression x qty) / 12` | Inputs are inches; profiles are priced per foot. |
| Aluminium weight | `feet / 12 x weightPer12ft` | Column labelled "12/FUT"; unit assumed kg. |
| Aluminium amount | `total weight x rate` | Single rate per sheet (382 for VADRAJ's DP pipe, 425-465 elsewhere). |
| Coating amount | `sum(feet x coatingRatePerFt)` per profile | One coating rate per profile; tables beside it are unused (I-19). |
| Glass amount | `glass sq.ft x rate` | Per-sheet glass or sheet rate; differs by category. |
| Accessories | list of `rate x count` lines | Counts are multiples of qty, track counts or totals. Differs per sheet. |
| Labour | `rate x billing sq.ft`; doors: `rate x number of doors` | VADRAJ: rate x sq.ft. |
| Profit | `rate x billing sq.ft` | Added twice on most sheets (I-01). |
| Quotation RATE | `total amount / billing sq.ft` | `#DIV/0!` when empty (I-17). |

All arithmetic is plain double precision; nothing is rounded, only displayed.

## 3. Categories

| Sheet | Blocks (rows) | What is specific |
|---|---|---|
| DOMAL | 2 TRACK (15), 3 TRACK (10), 4 TRACK (9) | Handle/clip/shutter/glass/rubber/woolpile columns; accessories include lock, bearing, connector, datta, male-female, angle, screw, silicon, Tempa Bhadu. |
| DOMAL MOSQUITO | 2T+net (15), 3T+net (10) | Adds net, PVC patti; clip counts vary by row (I-06). |
| R 40 | Single openable (10), Double openable (10) | Frame, shutter, mullion; glass and frame rubber. Double block quirks I-03, I-04. |
| 60 MM | 2 TRACK (12), 3 TRACK (10), 4 TRACK (10) | Top and bottom track, bearing patti, handle, interlock; per-profile weights. |
| 60 MM MOSQUITO | 2T+net (10), 3T+net (10) | Adds jali (net) and PVC patti; no minimum area. |
| 38 MM | 2 TRACK (10), 3 TRACK (10), 4 TRACK (10) | Same family as 60 MM with different deductions. Contains sample data. |
| SLIM 29 MM V VENTO | 2 TRACK (15), 3 TRACK (11) | Mini and rain-force interlock, SS rail, track rubber, bump stopper. |
| 42 MM GULF SERIES | 2 TRACK (15), 3 TRACK (11) | **Identical formulas to SLIM**; only constants (rates, weights, profit) differ. |
| 3x1 DOOR | 15 rows | Door map, middle, sheet, rubber; per-door constants (I-10). |
| 2 X 1 DOOR | 15 rows | Same layout as 3x1 with different constants and a transport line. |
| VADRAJ FIX | 20 rows | Fixed glass in one frame; DP pipe and glazing profiles; 5% margin (I-11). |

Sample data present in the original file: 38 MM (15 x 20, qty 1) and 60 MM (72 x 60, qty 100). The other sheets are empty.

## 4. What this means for the engine

1. **A rule is a list of steps.** Item steps (per row), group steps (sums, plus Excel's row-offset reads) and cost steps.
   Different categories are different step lists with different parameters, not different code.
2. **SLIM and 42 MM prove the model.** One rule definition, two parameter sets.
3. **`item_position` is required** (I-02 .. I-06): some formulas change by row.
4. **Excel functions needed:** `IF`, `CEILING` (Excel semantics for negatives), `SUM`, `MAX/MIN`, arithmetic, comparison. Nothing else appears in the workbook.
5. **Totals can be weighted by position** (I-04 reads the TOTAL row), so group steps must support "sum of an item column" and "read a cell from the totals row".
6. **Flat charges** (Tempa Bhadu, transport) belong to a group (one sheet), applied once per category per quotation.
7. **Parameters:** each sheet has 12-33 numeric constants that formulas read (listed per sheet in `docs/excel-mapping/*.md`).
   Defaults are seeded from the workbook; users edit their own copies; a saved quotation keeps its own values.

## 5. Assumptions (flagged, not decisions)

- Units: inches, sq.ft, aluminium weight in kg, currency INR.
- A sheet's total equals the sum of its blocks, so a quotation group equals one sheet.
- Per-item PDF prices are new logic and are not part of Excel; they wait for approval after a rounding check in Phase 3.
