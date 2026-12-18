# 2 X 1 DOOR

_Generated from `docs/reference/Window-cotashin.original.xlsx` by `tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._

## Input blocks

| Block | Rows | Length | Height | Qty |
|---|---|---|---|---|
| DOOR | 4-18 (15 rows) | B | C | D |

## Per-item formulas: DOOR (rows 4-18)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=((S{r}*T{r})/144)*D{r}` | 4-18 |
| F | DOOR MAP / LENGTH | `=(B{r}-0.5)` | 4-18 |
| G | HEIGHT | `=(C{r}-0.5)` | 4-18 |
| H | CUTTING MAP / LENGTH | `=F{r}-4` | 4-4 |
| H | CUTTING MAP / LENGTH | `=(F{r}-5.5)*D{r}` | 5-18 |
| I | HEIGHT | `=G{r}` | 4-4 |
| I | HEIGHT | `=G{r}*D{r}` | 5-18 |
| J | HANDLE | `=(H{r}*2*D{r})+(I{r}*2*D{r})` | 4-18 |
| K | MIDDLE | `=(H{r}*D{r})` | 4-18 |
| L | SHEET MAP / LENGTH | `=(H{r}+0.625)` | 4-18 |
| M | HEIGHT | `=(C{r}-7)/2` | 4-4 |
| M | HEIGHT | `=(C{r}-10)/2` | 5-18 |
| N | PCS | `=(D{r}*2)` | 4-18 |
| O | SQ.FT | `=(P{r}*Q{r}*N{r})/144` | 4-18 |
| P | SHEET ACTUAL SIZE | `=IF(L{r}<=3, 0, IF(L{r}<=6, 3, IF(L{r}<=3, CEILING(L{r}, 3), CEILING(L{r}, 3))))` | 4-18 |
| Q |  | `=IF(M{r}<=3, 0, IF(M{r}<=6, 3, IF(M{r}<=3, CEILING(M{r}, 3), CEILING(M{r}, 3))))` | 4-18 |
| R | INCH / RUBBER | `=((L{r}*2)+(M{r}*2))*N{r}` | 4-18 |
| S | DOOR BILLING MAP | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 4-18 |
| T |  | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 4-18 |

## Position-dependent behaviour (reproduce exactly; see docs/excel-issues.md)

| Block | Col | Header | Observation |
|---|---|---|---|
| DOOR | H | CUTTING MAP / LENGTH | formula changes between rows |
| DOOR | I | HEIGHT | formula changes between rows |
| DOOR | M | HEIGHT | formula changes between rows |

## Totals, cost summary and quotation cells

| Cell | Label | Formula | Value in original file |
|---|---|---|---|
| D19 |  | `=SUM(D4:D18)` | 0 |
| E19 |  | `=SUM(E4:E18)` | 0 |
| J19 | TOTAL  FT = | `=SUM(J4:J18)/12` | 0 |
| K19 | TOTAL  FT = | `=SUM(K4:K18)/12` | 0 |
| O19 | TOTAL  FT = | `=SUM(O4:O18)` | 0 |
| R19 | TOTAL  FT = | `=SUM(R4:R18)/12` | 0 |
| C22 | 2 X 1 HANDLE | `=J19` | 0 |
| E22 | 2 X 1 HANDLE | `=(D22/12)*C22` | 0 |
| G22 | 2 X 1 HANDLE | `=(C22*F22)` | 0 |
| C23 | 3 X 1 MIDLE | `=K19` | 0 |
| E23 | 3 X 1 MIDLE | `=(D23/12)*C23` | 0 |
| G23 | 3 X 1 MIDLE | `=(C23*F23)` | 0 |
| E24 | TOTAL WEIGHT= | `=(E22+E23)` | 0 |
| G24 | AMOUNT = | `=SUM(G22:G23)` | 0 |
| E26 | AMOUNT = | `=(E24*E25)+(D19*50)` | 0 |
| C29 | TOTAL SQ.FT | `=O19` | 0 |
| F29 | TOTAL SQ.FT | `=R19` | 0 |
| G29 | TOTAL SQ.FT | `=D19*250` | 0 |
| M29 | TOTAL SQ.FT | `=E19` | 0 |
| C31 | AMOUNT | `=(C29*C30)` | 0 |
| M31 | RATE | `=(M33/M29)` | #DIV/0! |
| M33 | TOTAL AMOUNT | `=AH12` | 250 |
| B35 | HALDRAF | `=D19` | 0 |
| D35 | HALDRAF | `=(B35*C35)` | 0 |
| B36 | MIJAGARA | `=D19*3` | 0 |
| D36 | MIJAGARA | `=(B36*C36)` | 0 |
| B37 | RUBBER | `=F29` | 0 |
| D37 | RUBBER | `=(B37/30)*C37` | 0 |
| B38 | SCREW | `=D19` | 0 |
| D38 | SCREW | `=(B38*C38)` | 0 |
| D39 | TRANSPORT | `=(B39*C39)` | 250 |
| D40 | TOTAL = | `=SUM(D35:D39)` | 250 |
| AH60 | PROFIT | `=(E19*AG60)` | 0 |

## Parameters (numeric constants read by formulas)

These become per-user, editable, category-specific parameters/rates.

| Cell | Label | Default |
|---|---|---|
| AG10 | PROFIT | 50.0 |
| D22 | 2 X 1 HANDLE | 1.5 |
| F22 | 2 X 1 HANDLE | 12.4 |
| D23 | 3 X 1 MIDLE | 2.2 |
| F23 | 3 X 1 MIDLE | 16.5 |
| E25 | RATE | 425.0 |
| C30 | RATE | 60.0 |
| C35 | HALDRAF | 90.0 |
| C36 | MIJAGARA | 25.0 |
| C37 | RUBBER | 105.0 |
| C38 | SCREW | 35.0 |
| B39 | TRANSPORT | 1.0 |
| C39 | TRANSPORT | 250.0 |
| AG60 | PROFIT | 0.0 |
