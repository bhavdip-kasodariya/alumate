# DOMAL

_Generated from `docs/reference/Window-cotashin.original.xlsx` by `tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._

## Input blocks

| Block | Rows | Length | Height | Qty |
|---|---|---|---|---|
| 2 TRACK | 6-20 (15 rows) | C | D | E |
| 3 TRACK | 26-35 (10 rows) | C | D | E |
| 4 TRACK | 41-49 (9 rows) | C | D | E |

## Per-item formulas: 2 TRACK (rows 6-20)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| F | SQ.FT | `=IF((T{r}*U{r})/144<10,10,(T{r}*U{r})/144)*E{r}` | 6-20 |
| G | TOTAL TRACK | `=(((C{r}*2)+(D{r}*2))*E{r})/12` | 6-20 |
| H | SHUTTER / HANDLE / LENGTH | `=(((((C{r}-0.5)/2))*4)/12)*E{r}` | 6-20 |
| I | HEIGHT | `=(((D{r}-2.75)*4)/12)*E{r}` | 6-20 |
| J | CLIP | `=(((D{r}-2.75)*2)/12)*E{r}` | 6-20 |
| K | QTY | `=(E{r}*2)` | 6-20 |
| L | GLASS / LENGTH | `=((((C{r}-0.5))/2)-4.125)` | 6-20 |
| M | HEIGHT | `=((D{r}-2.75)-4.125)` | 6-20 |
| N | CUTTING MAP | `=IF(L{r}<=3, 3, IF(L{r}<=6, 6, IF(L{r}<=36, CEILING(L{r}, 3), CEILING(L{r}, 6))))` | 6-20 |
| O |  | `=IF(M{r}<=3, 3, IF(M{r}<=6, 6, IF(M{r}<=36, CEILING(M{r}, 3), CEILING(M{r}, 6))))` | 6-20 |
| P | PCS | `=(E{r}*2)` | 6-20 |
| Q | SQ.FT | `=((N{r}*O{r}*P{r})/144)` | 6-20 |
| R | RUBBER | `=(((L{r}*2)+(M{r}*2))*P{r})/12` | 6-20 |
| S | WOOLPLY | `=(H{r}*2)+(I{r})` | 6-20 |
| T | TRACK SQ.FT / LENGTH | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 6-20 |
| U | HEIGHT | `=IF(D{r}<=3, 0, IF(D{r}<=6, 3, IF(D{r}<=3, CEILING(D{r}, 3), CEILING(D{r}, 3))))` | 6-20 |

## Per-item formulas: 3 TRACK (rows 26-35)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| F | SQ.FT | `=IF((T{r}*U{r})/144<10,10,(T{r}*U{r})/144)*E{r}` | 26-35 |
| G | TOTAL TRACK | `=(((C{r}*2)+(D{r}*2))*E{r})/12` | 26-35 |
| H | SHUTTER / HANDLE / LENGTH | `=((((C{r}+2)/3)*6)/12)*E{r}` | 26-35 |
| I | HEIGHT | `=(((D{r}-2.75)*6)/12)*E{r}` | 26-35 |
| J | CLIP | `=(((D{r}-2.75)/12)*4)*E{r}` | 26-35 |
| K | QTY | `=(E{r}*4)` | 26-35 |
| L | GLASS / LENGTH | `=((((C{r}+2))/3)-4.125)` | 26-35 |
| M | HEIGHT | `=((D{r}-2.75)-4.125)` | 26-35 |
| N |  | `=IF(L{r}<=3, 3, IF(L{r}<=6, 6, IF(L{r}<=36, CEILING(L{r}, 3), CEILING(L{r}, 6))))` | 26-35 |
| O |  | `=IF(M{r}<=3, 3, IF(M{r}<=6, 6, IF(M{r}<=36, CEILING(M{r}, 3), CEILING(M{r}, 6))))` | 26-35 |
| P | PCS | `=(E{r}*3)` | 26-35 |
| Q | SQ.FT | `=((N{r}*O{r}*P{r})/144)` | 26-35 |
| R | RUBBER | `=(((L{r}*2)+(M{r}*2))*P{r})/12` | 26-31 |
| S | WOOLPLY | `=(H{r}*2)+(I{r}/6)*4` | 26-35 |
| T | TRACK SQ.FT / LENGTH | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 26-35 |
| U | HEIGHT | `=IF(D{r}<=3, 0, IF(D{r}<=6, 3, IF(D{r}<=3, CEILING(D{r}, 3), CEILING(D{r}, 3))))` | 26-35 |

## Per-item formulas: 4 TRACK (rows 41-49)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| F | SQ.FT | `=IF((T{r}*U{r})/144<10,10,(T{r}*U{r})/144)*E{r}` | 41-49 |
| G | TOTAL TRACK | `=(((C{r}*2)+(D{r}*2))*E{r})/12` | 41-49 |
| H | SHUTTER / HANDLE / LENGTH | `=((((C{r}+4.5)/4)*8)/12)*E{r}` | 41-49 |
| I | HEIGHT | `=(((D{r}-2.75)/12)*E{r})*8` | 41-41 |
| I | HEIGHT | `=(((D{r}-2.75)*8)/12)*E{r}` | 42-49 |
| J | CLIP | `=((((D{r}-2.75)*6)/12)*E{r})` | 41-49 |
| K | QTY | `=(E{r}*6)` | 41-49 |
| L | GLASS / LENGTH | `=((((C{r}+4.5))/4)-4.125)` | 41-49 |
| M | HEIGHT | `=((D{r}-2.75)-4.125)` | 41-49 |
| N |  | `=IF(L{r}<=3, 0, IF(L{r}<=6, 6, IF(L{r}<=36, CEILING(L{r}, 3), CEILING(L{r}, 6))))` | 41-49 |
| O |  | `=IF(M{r}<=3, 0, IF(M{r}<=6, 6, IF(M{r}<=36, CEILING(M{r}, 3), CEILING(M{r}, 6))))` | 41-49 |
| P | PCS | `=(E{r}*4)` | 41-49 |
| Q | SQ.FT | `=((N{r}*O{r}*P{r})/144)` | 41-49 |
| R | RUBBER | `=(((L{r}*2)+(M{r}*2))*P{r})/12` | 41-41 |
| S | WOOLPLY | `=(H{r}*2)+(I{r}/8)*4` | 41-49 |
| T | TRACK SQ.FT / LENGTH | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 41-49 |
| U | HEIGHT | `=IF(D{r}<=3, 0, IF(D{r}<=6, 3, IF(D{r}<=3, CEILING(D{r}, 3), CEILING(D{r}, 3))))` | 41-49 |

## Position-dependent behaviour (reproduce exactly; see docs/excel-issues.md)

| Block | Col | Header | Observation |
|---|---|---|---|
| 3 TRACK | R | RUBBER | no formula on rows 32-35 |
| 4 TRACK | I | HEIGHT | formula changes between rows |
| 4 TRACK | R | RUBBER | no formula on rows 42-49 |

## Totals, cost summary and quotation cells

| Cell | Label | Formula | Value in original file |
|---|---|---|---|
| AM2 | PROFIT | `=(F52*AL2)` | 0 |
| E21 | TOTAL | `=SUM(E6:E20)` | 0 |
| F21 | TOTAL | `=SUM(F6:F20)` | 0 |
| G21 | TOTAL | `=SUM(G6:G20)` | 0 |
| H21 | TOTAL | `=SUM(H6:H20)` | 0 |
| I21 | TOTAL | `=SUM(I6:I20)` | 0 |
| J21 | TOTAL | `=SUM(J6:J20)` | 0 |
| K21 | TOTAL | `=SUM(K6:K20)` | 0 |
| P21 | TOTAL | `=SUM(P6:P20)` | 0 |
| Q21 | TOTAL | `=SUM(Q6:Q20)` | 0 |
| R21 | TOTAL | `=SUM(R6:R20)` | 0 |
| S21 | TOTAL | `=SUM(S6:S20)` | 0 |
| T21 | TOTAL | `=(SUM(T6:T15)*2)/12` | 0 |
| U21 | TOTAL | `=(SUM(U6:U15)*2)/12` | 0 |
| E36 | TOTAL | `=SUM(E26:E35)` | 0 |
| F36 | TOTAL | `=SUM(F26:F35)` | 0 |
| G36 | TOTAL | `=SUM(G26:G35)` | 0 |
| H36 | TOTAL | `=SUM(H26:H35)` | 0 |
| I36 | TOTAL | `=SUM(I26:I35)` | 0 |
| J36 | TOTAL | `=SUM(J26:J35)` | 0 |
| K36 | TOTAL | `=SUM(K26:K35)` | 0 |
| P36 | TOTAL | `=SUM(P26:P35)` | 0 |
| Q36 | TOTAL | `=SUM(Q26:Q35)` | 0 |
| R36 | TOTAL | `=SUM(R26:R35)` | 0 |
| S36 | TOTAL | `=SUM(S26:S35)` | 0 |
| T36 | TOTAL | `=(SUM(T26:T35)*2)/12` | 0 |
| U36 | TOTAL | `=(SUM(U26:U35)*2)/12` | 0 |
| E50 | TOTAL | `=SUM(E41:E49)` | 0 |
| F50 | TOTAL | `=SUM(F41:F49)` | 0 |
| G50 | TOTAL | `=SUM(G41:G49)` | 0 |
| H50 | TOTAL | `=SUM(H41:H49)` | 0 |
| I50 | TOTAL | `=SUM(I41:I49)` | 0 |
| J50 | TOTAL | `=SUM(J41:J49)` | 0 |
| K50 | TOTAL | `=SUM(K41:K49)` | 0 |
| P50 | TOTAL | `=SUM(P41:P49)` | 0 |
| Q50 | TOTAL | `=SUM(Q41:Q49)` | 0 |
| R50 | TOTAL | `=SUM(R41:R49)` | 0 |
| S50 | TOTAL | `=SUM(S41:S49)` | 0 |
| T50 | TOTAL | `=(SUM(T41:T49)*2)/12` | 0 |
| U50 | TOTAL | `=(SUM(U41:U49)*2)/12` | 0 |
| E52 | FINAL TOTAL | `=(E21+E36+E50)` | 0 |
| F52 | FINAL TOTAL | `=SUM(F21+F36+F50)` | 0 |
| H52 | FINAL TOTAL | `=(H21+H36+H50)` | 0 |
| I52 | FINAL TOTAL | `=(I21+I36+I50)` | 0 |
| J52 | FINAL TOTAL | `=(J21+J36+J50)` | 0 |
| K52 | FINAL TOTAL | `=SUM(K21+K36+K50)` | 0 |
| P52 | FINAL TOTAL | `=SUM(P21+P36+P50)` | 0 |
| Q52 | FINAL TOTAL | `=SUM(Q21+Q36+Q50)` | 0 |
| S52 | FINAL TOTAL | `=(S21+S36+S50)` | 0 |
| C55 | HANDLE | `=SUM(H52+I52)` | 0 |
| E55 | HANDLE | `=((C55)/12)*D55` | 0 |
| G55 | HANDLE | `=(C55*F55)` | 0 |
| C56 | 2 TRACK | `=G21` | 0 |
| E56 | 2 TRACK | `=((C56)/12)*D56` | 0 |
| G56 | 2 TRACK | `=(C56*F56)` | 0 |
| C57 | 3 TRACK | `=G36` | 0 |
| E57 | 3 TRACK | `=((C57)/12)*D57` | 0 |
| G57 | 3 TRACK | `=(C57*F57)` | 0 |
| C58 | 4 TRACK | `=(T50+U50)` | 0 |
| E58 | 4 TRACK | `=((C58)/12)*D58` | 0 |
| G58 | 4 TRACK | `=(C58*F58)` | 0 |
| K58 | TOTAL SQ.FT | `=F52` | 0 |
| AM58 | PROFIT | `=(F52*AL58)` | 0 |
| C59 | CLIP | `=J52` | 0 |
| E59 | CLIP | `=((C59)/12)*D59` | 0 |
| G59 | CLIP | `=(C59*F59)` | 0 |
| AM59 | ALUMINIUM | `=E62` | 0 |
| E60 | TOTAL WEIGHT | `=SUM(E55:E59)` | 0 |
| G60 | COATING AMOUNT | `=SUM(G55:G59)` | 0 |
| K60 | RATE | `=(K62/F52)` | #DIV/0! |
| AM60 | GLASS | `=D67` | 0 |
| E61 | RATE | `=AL59` | 460 |
| AM61 | LABOUR | `=(F52*AL61)` | 0 |
| E62 | AMOUNT | `=(E60*E61)` | 0 |
| K62 | TOTAL AMOUNT | `=(AM2+SUM(AM58:AM63))` | 0 |
| AM62 | COATING | `=G60` | 0 |
| AM63 | ACCESSORIES | `=E83` | 0 |
| D65 | TOTAL SQ.FT | `=Q52` | 0 |
| D66 | RATE | `=AL60` | 72 |
| D67 | AMOUNT | `=(D65*D66)` | 0 |
| E71 | LOCK | `=((E52*2)*D71)` | 0 |
| E72 | BEARING | `=(((E21*4)+(E36*6)+(E50*8))*D72)` | 0 |
| E73 | CONNECTOR | `=(((E21*8)+(E36*12)+(E50*16))*D73)` | 0 |
| E74 | WOOL PLY | `=(S52)*D74` | 0 |
| E75 | RUBBER | `=(((R21+R36+R50)/25)*D75)` | 0 |
| E76 | DATTA | `=(E52*4*D76)` | 0 |
| E77 | MALE FEMALE | `=(K52*2*D77)` | 0 |
| E78 | CLIP | `=(P52*8)` | 0 |
| E79 | ANGLE | `=(E52*4*D79)` | 0 |
| E80 | SCREW | `=(E52*D80)` | 0 |
| E81 | SILICON | `=(E52*D81)` | 0 |
| E83 | AMOUNT | `=SUM(E71:E82)` | 0 |

## Parameters (numeric constants read by formulas)

These become per-user, editable, category-specific parameters/rates.

| Cell | Label | Default |
|---|---|---|
| AL2 | PROFIT | 50.0 |
| D55 | HANDLE | 2.5 |
| F55 | HANDLE | 18.4 |
| D56 | 2 TRACK | 2.85 |
| F56 | 2 TRACK | 21.3 |
| D57 | 3 TRACK | 4.1 |
| F57 | 3 TRACK | 26.5 |
| AL58 | PROFIT | 40.0 |
| D58 | 4 TRACK | 6.7 |
| F58 | 4 TRACK | 36.8 |
| AL59 | ALUMINIUM | 460.0 |
| D59 | CLIP | 1.15 |
| F59 | CLIP | 10.5 |
| AL60 | GLASS | 72.0 |
| AL61 | LABOUR | 40.0 |
| D71 | LOCK | 190.0 |
| D72 | BEARING | 32.0 |
| D73 | CONNECTOR | 13.0 |
| D74 | WOOL PLY | 2.0 |
| D75 | RUBBER | 220.0 |
| D76 | DATTA | 5.0 |
| D77 | MALE FEMALE | 5.0 |
| D79 | ANGLE | 7.0 |
| D80 | SCREW | 25.0 |
| D81 | SILICON | 25.0 |
| E82 | TEMPA BHADU | 0.0 |
