# VADRAJ FIX

_Generated from `docs/reference/Window-cotashin.original.xlsx` by `tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._

## Input blocks

| Block | Rows | Length | Height | Qty |
|---|---|---|---|---|
| FIX | 4-23 (20 rows) | B | C | D |

## Per-item formulas: FIX (rows 4-23)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=IF((T{r}*U{r})/144<10,10,(T{r}*U{r})/144)*D{r}` | 4-23 |
| F | DP PIPE / LENGTH | `=(B{r}-3)` | 4-23 |
| G | HEIGHT | `=C{r}` | 4-23 |
| H | TOTAL FT | `=(((F{r}*2)+(G{r}*2))*D{r})/12` | 4-23 |
| I | GLEZZING / LENGTH | `=B{r}-3` | 4-23 |
| J | HEIGHT | `=C{r}-3` | 4-23 |
| K | TOTAL FT | `=(((I{r}*4)+(J{r}*4))*D{r})/12` | 4-23 |
| L | GLASS MAP / LENGTH | `=(B{r}-3.375)` | 4-23 |
| M | HEIGHT | `=(C{r}-3.375)` | 4-23 |
| N | PCS | `=D{r}` | 4-23 |
| O | GLASS BILL MAP / LENGTH | `=IF(L{r}<=3, 3, IF(L{r}<=6, 6, IF(L{r}<=36, CEILING(L{r}, 3), CEILING(L{r}, 6))))` | 4-23 |
| P | HEIGHT | `=IF(M{r}<=3, 3, IF(M{r}<=6, 6, IF(M{r}<=36, CEILING(M{r}, 3), CEILING(M{r}, 6))))` | 4-23 |
| Q | SQ.FT | `=(O{r}*P{r}*D{r})/144` | 4-23 |
| R | RUBBER | `=(((L{r}*2)+(M{r}*2))*D{r})/12` | 4-23 |
| T | FRMAE MAP / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 4-23 |
| U | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 4-23 |
| V | PCS | `=D{r}` | 4-23 |

## Totals, cost summary and quotation cells

| Cell | Label | Formula | Value in original file |
|---|---|---|---|
| D25 |  | `=SUM(D4:D24)` | 0 |
| E25 |  | `=SUM(E4:E24)` | 0 |
| H25 |  | `=SUM(H4:H24)` | 0 |
| K25 |  | `=SUM(K4:K24)` | 0 |
| Q25 |  | `=SUM(Q4:Q24)` | 0 |
| R25 |  | `=SUM(R4:R24)` | 0 |
| D31 | TOTAL SQ.FT | `=E25` | 0 |
| M31 | ALUMINIUM | `=T33` | 0 |
| P31 | DP PIPE | `=H25` | 0 |
| R31 | DP PIPE | `=((P31/12)*Q31)` | 0 |
| T31 | DP PIPE | `=(R31*S31)` | 0 |
| M32 | GLASS | `=S50` | 0 |
| P32 | GLZ | `=K25` | 0 |
| T32 | GLZ | `=(P32*Q32)` | 0 |
| D33 | RATE | `=(D35/D31)` | #DIV/0! |
| M33 | COATING | `=S38` | 0 |
| T33 | AMOUNT | `=SUM(T31:T32)` | 0 |
| M34 | ACCESSORIES | `=S45` | 0 |
| D35 | AMOUNT = | `=(M39)` | 0 |
| M35 | LABOUR | `=Q50` | 0 |
| Q36 | DP PIPE | `=P31` | 0 |
| S36 | DP PIPE | `=(Q36*R36)` | 0 |
| M37 | TOTAL = | `=SUM(M31:N36)` | 0 |
| Q37 | GLZ | `=P32` | 0 |
| S37 | GLZ | `=(Q37*R37)` | 0 |
| M38 | HIREN MARGIN | `=(M37*0.05)` | 0 |
| S38 | AMOUNT | `=SUM(S36:S37)` | 0 |
| M39 | FINAL QUATATION = | `=SUM(M37:M38)` | 0 |
| Q41 | ANGLE | `=(D25*4)` | 0 |
| S41 | ANGLE | `=(Q41*R41)` | 0 |
| Q42 | SCREW | `=D25` | 0 |
| S42 | SCREW | `=(Q42*R42)` | 0 |
| Q43 | RUBBER | `=R25` | 0 |
| S43 | RUBBER | `=((Q43*R43)/18)` | 0 |
| Q44 | SILICON | `=D25` | 0 |
| S44 | SILICON | `=(Q44*R44)` | 0 |
| S45 | AMOUNT | `=SUM(S41:S44)` | 0 |
| Q48 | TOTAL SQ.FT | `=E25` | 0 |
| S48 | TOTAL SQFT | `=Q25` | 0 |
| Q50 | AMOUNT | `=(Q48*Q49)` | 0 |
| S50 | AMOUNT | `=(S48*S49)` | 0 |

## Parameters (numeric constants read by formulas)

These become per-user, editable, category-specific parameters/rates.

| Cell | Label | Default |
|---|---|---|
| Q31 | DP PIPE | 2.4 |
| S31 | DP PIPE | 382.0 |
| Q32 | GLZ | 12.0 |
| M36 | TRANSPORT | 0.0 |
| R36 | DP PIPE | 14.6 |
| R37 | GLZ | 5.0 |
| R41 | ANGLE | 6.0 |
| R42 | SCREW | 25.0 |
| R43 | RUBBER | 130.0 |
| R44 | SILICON | 40.0 |
| Q49 | RATE | 25.0 |
| S49 | RATE | 105.0 |
