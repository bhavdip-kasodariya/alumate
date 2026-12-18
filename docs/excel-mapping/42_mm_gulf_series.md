# 42 MM GULF SERIES

_Generated from `docs/reference/Window-cotashin.original.xlsx` by `tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._

## Input blocks

| Block | Rows | Length | Height | Qty |
|---|---|---|---|---|
| 2 TRACK | 6-20 (15 rows) | B | C | D |
| 3 TRACK | 26-36 (11 rows) | B | C | D |

## Per-item formulas: 2 TRACK (rows 6-20)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=IF((S{r}*T{r})/144<10,10,(S{r}*T{r})/144)*D{r}` | 6-20 |
| F | TOTAL TRACK | `=(((S{r}*2)+(T{r}*2))/12)*D{r}` | 6-20 |
| G | SHUTTER / HANDLE / LENGTH | `=((((B{r}-3.75)/2)/12)*4)*D{r}` | 6-20 |
| H | HEIGHT | `=(((C{r}-3)/12)*2)*D{r}` | 6-20 |
| I | MINI INTERLOCK | `=(H{r}*D{r})/2` | 6-20 |
| J | RAIN FORCE INTERLOCK | `=(H{r}*D{r})/2` | 6-20 |
| K | GLASS / LENGTH | `=(((B{r}-3.75)/2)+1.75)` | 6-20 |
| L | HEIGHT | `=(C{r}-3)-4.125` | 6-20 |
| M | CUTTING MAP | `=IF(K{r}<=3, 3, IF(K{r}<=6, 6, IF(K{r}<=36, CEILING(K{r}, 3), CEILING(K{r}, 6))))` | 6-20 |
| N |  | `=IF(L{r}<=3, 3, IF(L{r}<=6, 6, IF(L{r}<=36, CEILING(L{r}, 3), CEILING(L{r}, 6))))` | 6-20 |
| O | PCS | `=2*D{r}` | 6-20 |
| P | SQ.FT | `=(M{r}*N{r}*O{r})/144` | 6-20 |
| Q | RUBBER | `=(((K{r}*2)+(L{r}*2))*O{r})/12` | 6-20 |
| R | WOOLPLY | `=(G{r}*2)+(H{r}*2)` | 6-20 |
| S | TRACK SQ.FT / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 6-20 |
| T | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 6-20 |
| U | SS RAIL | `=((B{r}-2)*2*D{r})/12` | 6-20 |
| V | TRACK RUBBER | `=(((B{r}*2)+(C{r}*4))/12)*D{r}` | 6-20 |

## Per-item formulas: 3 TRACK (rows 26-36)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=IF((S{r}*T{r})/144<10,10,(S{r}*T{r})/144)*D{r}` | 26-36 |
| F | TOTAL TRACK | `=(((B{r}*2)+(C{r}*2))*D{r})/12` | 26-36 |
| G | SHUTTER / HANDLE / LENGTH | `=((((B{r}-4.5)/3)*6)/12)*D{r}` | 26-36 |
| H | HEIGHT | `=(((C{r}-3)*2)/12)*D{r}` | 26-36 |
| I | MINI INTERLOCK | `=(((C{r}-3)/12)*2)*D{r}` | 26-36 |
| J | RAIN FORCE INTERLOCK | `=(((C{r}-3)/12)*2)*D{r}` | 26-36 |
| K | GLASS / LENGTH | `=((B{r}-4.5)/3)+1.75` | 26-36 |
| L | HEIGHT | `=(C{r}-3)-4.125` | 26-36 |
| M |  | `=IF(K{r}<=3, 3, IF(K{r}<=6, 6, IF(K{r}<=36, CEILING(K{r}, 3), CEILING(K{r}, 6))))` | 26-36 |
| N |  | `=IF(L{r}<=3, 3, IF(L{r}<=6, 6, IF(L{r}<=36, CEILING(L{r}, 3), CEILING(L{r}, 6))))` | 26-36 |
| O | PCS | `=(D{r}*3)` | 26-36 |
| P | SQ.FT | `=((M{r}*N{r}*O{r})/144)` | 26-36 |
| Q | RUBBER | `=(((K{r}*2)+(L{r}*2))*O{r})/12` | 26-36 |
| R | WOOLPLY | `=(G{r}*2)+(H{r}/6)*4` | 26-36 |
| S | TRACK SQ.FT / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 26-36 |
| T | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 26-36 |
| U | SS RAIL | `=(((B{r}-2)*3)/12)*D{r}` | 26-36 |
| V | TRACK RUBBER | `=(((B{r}*3)+(C{r}*4))/12)*D{r}` | 26-36 |

## Totals, cost summary and quotation cells

| Cell | Label | Formula | Value in original file |
|---|---|---|---|
| AE2 | PROFIT | `=(AD2*P47)` | 0 |
| D21 | TOTAL | `=SUM(D6:D20)` | 0 |
| E21 | TOTAL | `=SUM(E6:E20)` | 0 |
| F21 | TOTAL | `=SUM(F6:F20)` | 0 |
| G21 | TOTAL | `=SUM(G6:G20)` | 0 |
| H21 | TOTAL | `=SUM(H6:H20)` | 0 |
| I21 | TOTAL | `=SUM(I6:I20)` | 0 |
| J21 | TOTAL | `=SUM(J6:J20)` | 0 |
| O21 | TOTAL | `=SUM(O6:O20)` | 0 |
| P21 | TOTAL | `=SUM(P6:P20)` | 0 |
| Q21 | TOTAL | `=SUM(Q6:Q20)` | 0 |
| R21 | TOTAL | `=SUM(R6:R20)` | 0 |
| U21 | TOTAL | `=SUM(U6:U20)` | 0 |
| V21 | TOTAL | `=SUM(V6:V20)` | 0 |
| D37 | TOTAL | `=SUM(D26:D36)` | 0 |
| E37 | TOTAL | `=SUM(E26:E35)` | 0 |
| F37 | TOTAL | `=SUM(F26:F35)` | 0 |
| G37 | TOTAL | `=SUM(G26:G35)` | 0 |
| H37 | TOTAL | `=SUM(H26:H35)` | 0 |
| I37 | TOTAL | `=SUM(I26:I35)` | 0 |
| J37 | TOTAL | `=SUM(J26:J35)` | 0 |
| O37 | TOTAL | `=SUM(O26:O35)` | 0 |
| P37 | TOTAL | `=SUM(P26:P35)` | 0 |
| Q37 | TOTAL | `=SUM(Q26:Q35)` | 0 |
| R37 | TOTAL | `=SUM(R26:R35)` | 0 |
| U37 | TOTAL | `=SUM(U26:U35)` | 0 |
| V37 | TOTAL | `=SUM(V26:V35)` | 0 |
| D38 | GRAND TOTAL | `=(D21+D37)` | 0 |
| E38 | GRAND TOTAL | `=(E21+E37)` | 0 |
| F38 | GRAND TOTAL | `=(F21+F37)` | 0 |
| G38 | GRAND TOTAL | `=(G21+G37)` | 0 |
| H38 | GRAND TOTAL | `=(H21+H37)` | 0 |
| I38 | GRAND TOTAL | `=(I21+I37)` | 0 |
| J38 | GRAND TOTAL | `=(J21+J37)` | 0 |
| O38 | GRAND TOTAL | `=(O21+O37)` | 0 |
| P38 | GRAND TOTAL | `=(P21+P37)` | 0 |
| Q38 | GRAND TOTAL | `=(Q21+Q37)` | 0 |
| R38 | GRAND TOTAL | `=(R21+R37)` | 0 |
| U38 | GRAND TOTAL | `=(U21+U37)` | 0 |
| V38 | GRAND TOTAL | `=(V21+V37)` | 0 |
| B41 | HANDLE | `=(G38+H38)` | 0 |
| D41 | HANDLE | `=((B41/12)*C41)` | 0 |
| F41 | HANDLE | `=(B41*E41)` | 0 |
| B42 | MINI | `=I38` | 0 |
| D42 | MINI | `=((B42)/12)*C42` | 0 |
| F42 | MINI | `=(B42*E42)` | 0 |
| J42 | LOCK | `=(D38*2)*I42` | 0 |
| B43 | RAIN | `=J38` | 0 |
| D43 | RAIN | `=(B43/12)*C43` | 0 |
| F43 | RAIN | `=(B43*E43)` | 0 |
| J43 | BEARING | `=((D21*4)+(D37*6))*I43` | 0 |
| AE43 | PROFIT | `=(AD43*E38)` | 0 |
| B44 | 2 TRACK | `=F21` | 0 |
| D44 | 2 TRACK | `=(B44/12)*C44` | 0 |
| F44 | 2 TRACK | `=(B44*E44)` | 0 |
| J44 | CONNECTOR | `=(I44*D38*4)` | 0 |
| AE44 | ALUMINIUM | `=(AD44*D47)` | 0 |
| B45 | 3 TRACK | `=F37` | 0 |
| D45 | 3 TRACK | `=(B45/12)*C45` | 0 |
| F45 | 3 TRACK | `=(B45*E45)` | 0 |
| J45 | SLIM CONNECTOR | `=((D21*4)+(D37*8))*I45` | 0 |
| AE45 | GLASS | `=(AD45*P38)` | 0 |
| B46 | SS RAIL | `=U38` | 0 |
| F46 | SS RAIL | `=(B46*E46)` | 0 |
| J46 | WOOL PLY | `=(R38*I46)` | 0 |
| AE46 | LABOUR | `=(AD46*F38)` | 0 |
| D47 | TOTAL WEIGHT | `=SUM(D41:D45)` | 0 |
| F47 | COATING AMOUNT | `=SUM(F41:F45)` | 0 |
| J47 | RUBBER | `=(Q38/25)*I47` | 0 |
| P47 | TOTAL SQ.FT | `=E38` | 0 |
| AE47 | COATING | `=F47` | 0 |
| D48 | RATE | `=AD44` | 458 |
| J48 | BUMP STOPPER | `=((D21*1)+(D37*2))*I48` | 0 |
| AE48 | ACCESSORIES | `=J60` | 0 |
| D49 | AMOUNT | `=(D47*D48)` | 0 |
| J49 | DATTA | `=(D38*4*I49)` | 0 |
| P49 | RATE | `=(P51/P47)` | #DIV/0! |
| AE49 | TOTAL = | `=SUM(AE43:AE48)+AE2` | 0 |
| J50 | MALE FEMALE | `=((D21*4)+(D37*8))*I50` | 0 |
| J51 | CLIP CAP | `=((D21*2)+(D37*4))*I51` | 0 |
| P51 | TOTAL AMOUNT | `=AE49` | 0 |
| C52 | TOTAL SQ.FT | `=P38` | 0 |
| J52 | CLIP | `=((D21*8)+(D37*8))*I52` | 0 |
| C53 | RATE | `=AD45` | 100 |
| J53 | ANGLE | `=(D38*4*I53)` | 0 |
| C54 | AMOUNT | `=(C52*C53)` | 0 |
| J54 | SCREW | `=D38*I54` | 0 |
| J55 | SILICON | `=D38*I55` | 0 |
| J56 | TRACK RUBBER | `=I56*V38` | 0 |
| J57 | DUST PAD | `=((D21*2)+(D37*4))*I57` | 0 |
| J58 | SS RAIL | `=B46*I58` | 0 |
| J59 | TEMPA BHADU | `=D38*I59` | 0 |
| J60 | AMOUNT | `=SUM(J42:J59)` | 0 |

## Parameters (numeric constants read by formulas)

These become per-user, editable, category-specific parameters/rates.

| Cell | Label | Default |
|---|---|---|
| AD2 | PROFIT | 115.0 |
| C41 | HANDLE | 4.7 |
| E41 | HANDLE | 26.5 |
| C42 | MINI | 3.3 |
| E42 | MINI | 15.0 |
| I42 | LOCK | 1000.0 |
| AD43 | PROFIT | 40.0 |
| C43 | RAIN | 5.5 |
| E43 | RAIN | 26.5 |
| I43 | BEARING | 95.0 |
| AD44 | ALUMINIUM | 458.0 |
| C44 | 2 TRACK | 6.5 |
| E44 | 2 TRACK | 39.0 |
| I44 | CONNECTOR | 13.0 |
| AD45 | GLASS | 100.0 |
| C45 | 3 TRACK | 8.4 |
| E45 | 3 TRACK | 46.0 |
| I45 | SLIM CONNECTOR | 20.0 |
| AD46 | LABOUR | 55.0 |
| I46 | WOOL PLY | 2.0 |
| I47 | RUBBER | 225.0 |
| I48 | BUMP STOPPER | 75.0 |
| I49 | DATTA | 5.0 |
| I50 | MALE FEMALE | 5.0 |
| I51 | CLIP CAP | 5.0 |
| I52 | CLIP | 1.0 |
| I53 | ANGLE | 7.0 |
| I54 | SCREW | 35.0 |
| I55 | SILICON | 35.0 |
| I56 | TRACK RUBBER | 7.0 |
| I57 | DUST PAD | 10.0 |
| I58 | SS RAIL | 45.0 |
| I59 | TEMPA BHADU | 0.0 |
