# DOMAL MOSQUITO

_Generated from `docs/reference/Window-cotashin.original.xlsx` by `tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._

## Input blocks

| Block | Rows | Length | Height | Qty |
|---|---|---|---|---|
| 2 TRACK + MACHHAR | 7-21 (15 rows) | B | C | D |
| 3 TRACK + MACHHAR | 27-36 (10 rows) | B | C | D |

## Per-item formulas: 2 TRACK + MACHHAR (rows 7-21)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=IF((W{r}*X{r})/144<10,10,(W{r}*X{r})/144)*D{r}` | 7-21 |
| F | TOTAL TRACK | `=(((B{r}*2)+(C{r}*2))*D{r})/12` | 7-21 |
| G | SHUTTER / HANDLE / LENGTH | `=(((((B{r}-0.5)/2))*6)/12)*D{r}` | 7-21 |
| H | HEIGHT | `=(((C{r}-2.75)*6)/12)*D{r}` | 7-21 |
| I | CLIP | `=(((C{r}-2.75)*3)/12)*D{r}` | 7-21 |
| J | QTY | `=(D{r}*3)` | 7-9 |
| J | QTY | `=(D{r}*2)` | 10-21 |
| K | GLASS / LENGTH | `=((((B{r}-0.5))/2)-4.125)` | 7-21 |
| L | HEIGHT | `=((C{r}-2.75)-4.125)` | 7-21 |
| M | CUTTING MAP | `=IF(K{r}<=36,CEILING(K{r},3),CEILING(K{r},6))` | 7-21 |
| N |  | `=IF(L{r}<=36,CEILING(L{r},3),CEILING(L{r},6))` | 7-21 |
| O | PCS | `=(D{r}*2)` | 7-21 |
| P | SQ.FT | `=((M{r}*N{r}*O{r})/144)` | 7-21 |
| Q | MOSQUITO NET / LENGTH | `=(B{r}-0.5)/2` | 7-21 |
| R | HEIGHT | `=(C{r}-2.75)` | 7-21 |
| S | SQ.FT | `=P{r}/2` | 7-21 |
| T | RUBBER | `=(((K{r}*2)+(L{r}*2))*O{r})/12` | 7-21 |
| U | WOOLPLY | `=((G{r}*2)+(((C{r}-2.75)/12)*6))*D{r}` | 7-7 |
| U | WOOLPLY | `=(G{r}*2)+(H{r})` | 8-21 |
| V | PVC PATTI (FT) | `=(((Q{r}+Q{r}+R{r}+R{r})/12)*D{r})` | 7-21 |
| W | TRACK SQ.FT / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 7-21 |
| X | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 7-21 |

## Per-item formulas: 3 TRACK + MACHHAR (rows 27-36)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=IF((W{r}*X{r})/144<10,10,(W{r}*X{r})/144)*D{r}` | 27-36 |
| F | TOTAL TRACK | `=(((B{r}*2)+(C{r}*2))*D{r})/12` | 27-36 |
| G | SHUTTER / HANDLE / LENGTH | `=((((B{r}+2)/3)*8)/12)*D{r}` | 27-36 |
| H | HEIGHT | `=(((C{r}-2.75)*8)/12)*D{r}` | 27-36 |
| I | CLIP | `=(((C{r}-2.75)/12)*5)*D{r}` | 27-36 |
| J | QTY | `=(D{r}*5)` | 27-33 |
| J | QTY | `=(D{r}*4)` | 34-36 |
| K | GLASS / LENGTH | `=(((B{r}+2)/3)-4.125)` | 27-36 |
| L | HEIGHT | `=((C{r}-2.75)-4.125)` | 27-36 |
| M |  | `=IF(K{r}<=36,CEILING(K{r},3),CEILING(K{r},6))` | 27-36 |
| N |  | `=IF(L{r}<=36,CEILING(L{r},3),CEILING(L{r},6))` | 27-36 |
| O | PCS | `=(D{r}*3)` | 27-36 |
| P | SQ.FT | `=((M{r}*N{r}*O{r})/144)` | 27-36 |
| Q | MOSQUITO NET / LENGTH | `=(B{r}+2)/3` | 27-36 |
| R | HEIGHT | `=(C{r}-2.75)` | 27-36 |
| S | SQ.FT | `=(Q{r}*R{r}/144)*D{r}` | 27-36 |
| T | RUBBER | `=(((K{r}*2)+(L{r}*2))*O{r})/12` | 27-36 |
| U | WOOLPLY | `=(((G{r}*2)+(((C{r}-2.75)/12)*6)))*D{r}` | 27-36 |
| V | PVC PATTI | `=(((Q{r}+Q{r}+R{r}+R{r})/12)*D{r})` | 27-36 |
| W | TRACK SQ.FT / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 27-35 |
| W | TRACK SQ.FT / LENGTH | `=IF(F34<=3, 0, IF(F34<=6, 3, IF(F34<=3, CEILING(F34, 3), CEILING(F34, 3))))` | 36-36 |
| X | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 27-35 |
| X | HEIGHT | `=IF(G34<=3, 0, IF(G34<=6, 3, IF(G34<=3, CEILING(G34, 3), CEILING(G34, 3))))` | 36-36 |

## Position-dependent behaviour (reproduce exactly; see docs/excel-issues.md)

| Block | Col | Header | Observation |
|---|---|---|---|
| 2 TRACK + MACHHAR | J | QTY | formula changes between rows |
| 2 TRACK + MACHHAR | U | WOOLPLY | formula changes between rows |
| 3 TRACK + MACHHAR | J | QTY | formula changes between rows |
| 3 TRACK + MACHHAR | W | TRACK SQ.FT / LENGTH | formula changes between rows |
| 3 TRACK + MACHHAR | X | HEIGHT | formula changes between rows |

## Totals, cost summary and quotation cells

| Cell | Label | Formula | Value in original file |
|---|---|---|---|
| AI2 | PROFIT | `=(E39*AH2)` | 0 |
| D22 | TOTAL | `=SUM(D7:D21)` | 0 |
| E22 | TOTAL | `=SUM(E7:E21)` | 0 |
| F22 | TOTAL | `=SUM(F7:F21)` | 0 |
| G22 | TOTAL | `=SUM(G7:G21)` | 0 |
| H22 | TOTAL | `=SUM(H7:H21)` | 0 |
| I22 | TOTAL | `=SUM(I7:I21)` | 0 |
| J22 | TOTAL | `=SUM(J7:J21)` | 0 |
| K22 | TOTAL | `=SUM(K7:K21)` | -65.625 |
| L22 | TOTAL | `=SUM(L7:L21)` | -103.125 |
| O22 | TOTAL | `=SUM(O7:O21)` | 0 |
| P22 | TOTAL | `=SUM(P7:P21)` | 0 |
| S22 | TOTAL | `=SUM(S7:S21)` | 0 |
| T22 | TOTAL | `=SUM(T7:T21)` | 0 |
| U22 | TOTAL | `=SUM(U7:U21)` | 0 |
| V22 | TOTAL | `=SUM(V7:V21)` | 0 |
| D37 | TOTAL | `=SUM(D27:D36)` | 0 |
| E37 | TOTAL | `=SUM(E27:E36)` | 0 |
| F37 | TOTAL | `=SUM(F27:F36)` | 0 |
| G37 | TOTAL | `=SUM(G27:G36)` | 0 |
| H37 | TOTAL | `=SUM(H27:H36)` | 0 |
| I37 | TOTAL | `=SUM(I27:I36)` | 0 |
| J37 | TOTAL | `=SUM(J27:J36)` | 0 |
| K37 | TOTAL | `=SUM(K27:K36)` | -34.58333333 |
| L37 | TOTAL | `=SUM(L27:L36)` | -68.75 |
| O37 | TOTAL | `=SUM(O27:O36)` | 0 |
| P37 | TOTAL | `=SUM(P27:P36)` | 0 |
| S37 | TOTAL | `=SUM(S27:S36)` | 0 |
| T37 | TOTAL | `=SUM(T27:T36)` | 0 |
| U37 | TOTAL | `=SUM(U27:U36)` | 0 |
| V37 | TOTAL | `=SUM(V27:V36)` | 0 |
| D39 | FINAL TOTAL | `=(D22+D37)` | 0 |
| E39 | FINAL TOTAL | `=SUM(E22+E37)` | 0 |
| G39 | FINAL TOTAL | `=(G22+G37)` | 0 |
| H39 | FINAL TOTAL | `=(H22+H37)` | 0 |
| I39 | FINAL TOTAL | `=(I22+I37)` | 0 |
| J39 | FINAL TOTAL | `=SUM(J22+J37)` | 0 |
| O39 | FINAL TOTAL | `=SUM(O22+O37)` | 0 |
| P39 | FINAL TOTAL | `=SUM(P22+P37)` | 0 |
| S39 | FINAL TOTAL | `=(S22+S37)` | 0 |
| T39 | FINAL TOTAL | `=(T22+T37)` | 0 |
| U39 | FINAL TOTAL | `=(U22+U37)` | 0 |
| V39 | FINAL TOTAL | `=(V22+V37)` | 0 |
| B42 | HANDLE | `=SUM(G39+H39)` | 0 |
| D42 | HANDLE | `=((B42)/12)*C42` | 0 |
| F42 | HANDLE | `=(B42*E42)` | 0 |
| I42 | TOTAL SQ.FT | `=P39` | 0 |
| B43 | 2T + M | `=F22` | 0 |
| D43 | 2T + M | `=((B43)/12)*C43` | 0 |
| F43 | 2T + M | `=(B43*E43)` | 0 |
| I43 | RATE | `=AG57` | 67 |
| N43 | LOCK | `=((D39*3)*M43)` | 0 |
| B44 | 3T + M | `=F37` | 0 |
| D44 | 3T + M | `=((B44)/12)*C44` | 0 |
| F44 | 3T + M | `=(B44*E44)` | 0 |
| I44 | AMOUNT | `=(I42*I43)` | 0 |
| N44 | BEARING | `=(((D22*6)+(D37*8))*M44)` | 0 |
| B45 | CLIP | `=I39` | 0 |
| D45 | CLIP | `=((B45)/12)*C45` | 0 |
| F45 | CLIP | `=(B45*E45)` | 0 |
| N45 | CONNECTOR | `=(((D22*12)+(D37*16))*M45)` | 0 |
| D46 | TOTAL WEIGHT | `=SUM(D42:D45)` | 0 |
| F46 | COATING AMOUNT | `=SUM(F42:F45)` | 0 |
| N46 | WOOL PLY | `=(U39*M46)` | 0 |
| D47 | RATE | `=AG56` | 425 |
| N47 | RUBBER | `=(((T39/25)*M47))` | 0 |
| D48 | AMOUNT | `=(D46*D47)` | 0 |
| N48 | DATTA | `=(D39*6*M48)` | 0 |
| N49 | MALE FEMALE | `=(J39*2*M49)` | 0 |
| N50 | CLIP | `=(J39*8)` | 0 |
| N51 | ANGLE | `=(D39*4*M51)` | 0 |
| N52 | SCREW | `=(D39*M52)` | 0 |
| N53 | SILICON | `=(D39*M53)` | 0 |
| N54 | NET | `=(S39)*M54` | 0 |
| E55 | TOTAL SQ.FT | `=E39` | 0 |
| N55 | PVC PATTI | `=(V39)*M55` | 0 |
| AH55 | PROFIT | `=(E39*AG55)` | 0 |
| N56 | TEMPA BHADU | `=M56` | 500 |
| AH56 | ALUMINIUM | `=D48` | 0 |
| E57 | RATE | `=(E59/E39)` | #DIV/0! |
| N57 | AMOUNT | `=SUM(N43:N56)` | 500 |
| AH57 | GLASS | `=I44` | 0 |
| AH58 | LABOUR | `=(E39*AG58)` | 0 |
| E59 | TOTAL AMOUNT | `=(AI2+SUM(AH55:AH60))` | 500 |
| AH59 | COATING | `=F46` | 0 |
| AH60 | ACCESSORIES | `=N57` | 500 |

## Parameters (numeric constants read by formulas)

These become per-user, editable, category-specific parameters/rates.

| Cell | Label | Default |
|---|---|---|
| AH2 | PROFIT | 60.0 |
| C42 | HANDLE | 2.5 |
| E42 | HANDLE | 14.0 |
| C43 | 2T + M | 4.1 |
| E43 | 2T + M | 24.8 |
| M43 | LOCK | 190.0 |
| C44 | 3T + M | 7.0 |
| E44 | 3T + M | 35.0 |
| M44 | BEARING | 32.0 |
| C45 | CLIP | 1.15 |
| E45 | CLIP | 9.5 |
| M45 | CONNECTOR | 13.0 |
| M46 | WOOL PLY | 2.0 |
| M47 | RUBBER | 220.0 |
| M48 | DATTA | 5.0 |
| M49 | MALE FEMALE | 5.0 |
| M51 | ANGLE | 7.0 |
| M52 | SCREW | 25.0 |
| M53 | SILICON | 25.0 |
| M54 | NET | 40.0 |
| AG55 | PROFIT | 50.0 |
| M55 | PVC PATTI | 3.88 |
| AG56 | ALUMINIUM | 425.0 |
| M56 | TEMPA BHADU | 500.0 |
| AG57 | GLASS | 67.0 |
| AG58 | LABOUR | 50.0 |
