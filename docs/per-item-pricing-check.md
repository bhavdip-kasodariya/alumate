# Per-item PDF pricing – check before approval

Status: **DECIDED - Option C** (2026-12-18). The PDF does **not** show individual item prices. It shows the category-level total
amount and rate, as the Excel sheet does, plus each item's measurements, quantity and design. The final amount is the engine's
sheet result, printed without any extra rounding step beyond display formatting to 2 decimals. Per-item pricing is not implemented
and its evidence test was removed. The analysis below is kept for the record.

## What is proposed

Excel prices a whole sheet at once. To show an amount next to each window/door on the PDF, the proposal is:

    item amount = item billing sq.ft  x  the sheet's RATE        (RATE = sheet amount / sheet billing sq.ft)

"Item billing sq.ft" is the per-row SQ.FT column (after the 10 sq.ft minimum, where the sheet has one).

## What was checked

`tests/unit/calculation/perItemPricing.test.ts`, run on all 88 Excel fixtures (those with a non-empty quotation):

| Check | Result |
|---|---|
| Item billing sq.ft add up to the sheet's billing sq.ft | Exact (within 1e-9) on all 11 sheets, except the SLIM / 42 MM 11th 3 TRACK row (see I-21) |
| Unrounded item amounts add up to the sheet's final amount | Exact (within 1e-9) on all 11 sheets |
| Item amounts **rounded to paise** add up to the final amount rounded once | **Not always.** Differs by 1-3 paise in 3-6 of ~7 fixtures per sheet (max Rs 0.03 on 60 MM) |

## Conclusions

1. The proposal never changes the **final quotation amount**: that stays exactly Excel's number, because it is read from the sheet cell, not summed from items.
2. When items are shown rounded to paise (as a printed PDF must), the printed item amounts can differ from the printed total by a few paise. A customer adding them up would see a small mismatch.
3. The sheet total includes flat charges (e.g. Tempa Bhadu, transport) and the profit/margin lines spread over the rate, so a per-item amount is an average share, not a cost of that item.
4. SLIM 29 MM and 42 MM GULF: the 11th 3 TRACK item is not billed by Excel (I-21). A per-item price would show a value for an item the total does not include.

## Options (need your decision)

- **A. Show item amounts without the paise problem**: print items rounded to whole rupees only on the quotation lines and the final amount as Excel computes; add a note "amounts rounded". Still can mismatch by up to a rupee.
- **B. Last item absorbs the rounding remainder**: all item amounts rounded to paise, the last one adjusted so items sum exactly to the Excel total. Always adds up; the last item can differ from sq.ft x RATE by a paise or two. This is new rounding logic.
- **C. No per-item prices**: the PDF lists items with sizes and quantities and shows the sheet (category) amount and RATE per category group, exactly as Excel does. No new logic.

Recommendation: C for now (zero new logic), B only if you want per-item prices on the PDF.
