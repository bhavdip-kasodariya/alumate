# 60 MM MOSQUITO

_Generated from `docs/reference/Window-cotashin.original.xlsx` by `tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._

## Input blocks

| Block | Rows | Length | Height | Qty |
|---|---|---|---|---|
| 2 TRACK + MACHHAR | 6-15 (10 rows) | B | C | D |
| 3 TRACK + MACHHAR | 21-30 (10 rows) | B | C | D |

## Per-item formulas: 2 TRACK + MACHHAR (rows 6-15)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=(((R{r}*S{r})/144)*D{r})` | 6-15 |
| F | TOTAL / BOT | `=(B{r}*D{r})/12` | 6-15 |
| G | TOP | `=(((B{r}*D{r})+(C{r}*2*D{r})))/12` | 6-15 |
| H | SHUTTER / LENGTH / BEARING PATTI | `=((B{r}+0.5)/2)` | 6-15 |
| I | HEIGHT / HANDLE | `=((C{r}-1.625))` | 6-15 |
| J | INTERLOCK | `=((C{r}-1.625))` | 6-15 |
| K | GLASS / LENGTH | `=(H{r}-4.125)` | 6-15 |
| L | HEIGHT | `=(I{r}-4.125)` | 6-15 |
| M | PCS | `=V{r}` | 6-15 |
| N | SQ.FT | `=((T{r}*U{r}*V{r})/144)` | 6-15 |
| O | RUBBER | `=(((K{r}*2)+(L{r}*2))*M{r})/12` | 6-15 |
| P | WOOLPLY | `=((B{r}*12)+(C{r})*6)/12` | 6-15 |
| R | TRACK / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 6-15 |
| S | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 6-15 |
| T | GLASS / LENGTH | `=IF(K{r}<=36,CEILING(K{r},3),CEILING(K{r},6))` | 6-15 |
| U | HEIGHT | `=IF(L{r}<=36,CEILING(L{r},3),CEILING(L{r},6))` | 6-15 |
| V | PCS | `=(D{r}*2)` | 6-15 |
| W | SHUTTER / LENGTH / BEARING PATTI | `=(H{r}*D{r}*6)/12` | 6-15 |
| X | HEIGHT / HANDLE | `=(I{r}*D{r}*3)/12` | 6-15 |
| Y | INTERLOCK | `=(J{r}*D{r}*3)/12` | 6-15 |
| Z |  | `=((T{r}+T{r}+U{r}+U{r})/12)*D{r}` | 6-15 |

## Per-item formulas: 3 TRACK + MACHHAR (rows 21-30)

| Col | Header | Formula (`{r}` = own row) | Rows |
|---|---|---|---|
| E | SQ.FT | `=(((R{r}*S{r})/144)*D{r})` | 21-30 |
| F | TOTAL / BOT | `=(B{r}*D{r})/12` | 21-30 |
| G | TOP | `=(((B{r}*D{r})+(C{r}*2*D{r})))/12` | 21-30 |
| H | SHUTTER / LENGTH / BEARING PATTI | `=((B{r}+2.5)/3)` | 21-30 |
| I | HEIGHT / HANDLE | `=((C{r}-1.625))` | 21-30 |
| J | INTERLOCK | `=((C{r}-1.625))` | 21-30 |
| K | GLASS / LENGTH | `=(H{r}-4.125)` | 21-30 |
| L | HEIGHT | `=(I{r}-4.125)` | 21-30 |
| M | PCS | `=V{r}` | 21-30 |
| N | SQ.FT | `=((T{r}*U{r}*V{r})/144)` | 21-30 |
| O | RUBBER | `=(((K{r}*2)+(L{r}*2))*M{r})/12` | 21-30 |
| P | WOOLPLY | `=((B{r}*16)+(C{r})*6)/12` | 21-30 |
| R | TRACK / LENGTH | `=IF(B{r}<=3, 0, IF(B{r}<=6, 3, IF(B{r}<=3, CEILING(B{r}, 3), CEILING(B{r}, 3))))` | 21-30 |
| S | HEIGHT | `=IF(C{r}<=3, 0, IF(C{r}<=6, 3, IF(C{r}<=3, CEILING(C{r}, 3), CEILING(C{r}, 3))))` | 21-30 |
| T | GLASS / LENGTH | `=IF(K{r}<=36,CEILING(K{r},3),CEILING(K{r},6))` | 21-30 |
| U | HEIGHT | `=IF(L{r}<=36,CEILING(L{r},3),CEILING(L{r},6))` | 21-30 |
| V | PCS | `=(D{r}*3)` | 21-30 |
| W | SHUTTER / LENGTH / BEARING PATTI | `=(H{r}*D{r}*8)/12` | 21-30 |
| X | HEIGHT / HANDLE | `=(I{r}*D{r}*3)/12` | 21-30 |
| Y | INTERLOCK | `=(J{r}*D{r}*5)/12` | 21-30 |

## Totals, cost summary and quotation cells

| Cell | Label | Formula | Value in original file |
|---|---|---|---|
| AM1 | PROFIT | `=(E32*AL1)` | 0 |
| AN1 | PROFIT | `=(AM1/E32)` | #DIV/0! |
| D16 | TOTAL | `=SUM(D6:D15)` | 0 |
| E16 | TOTAL | `=SUM(E5:E15)` | 0 |
| F16 | TOTAL | `=(SUM(F6:F15))` | 0 |
| G16 | TOTAL | `=(SUM(G6:G15))` | 0 |
| H16 | TOTAL | `=(SUM(H6:H15)*4)/12` | 0.8333333333 |
| I16 | TOTAL | `=(SUM(I6:I15)*2)/12` | -2.708333333 |
| J16 | TOTAL | `=(SUM(J6:J15)*2)/12` | -2.708333333 |
| N16 | TOTAL | `=SUM(N6:N15)` | 0 |
| O16 | TOTAL | `=SUM(O6:O15)` | 0 |
| P16 | TOTAL | `=SUM(P6:P15)` | 0 |
| V16 | TOTAL | `=SUM(V6:V15)` | 0 |
| W16 | TOTAL | `=SUM(W6:W15)` | 0 |
| X16 | TOTAL | `=SUM(X6:X15)` | 0 |
| Y16 | TOTAL | `=SUM(Y6:Y15)` | 0 |
| Z16 | TOTAL | `=SUM(Z6:Z15)` | 0 |
| D31 | TOTAL | `=SUM(D20:D30)` | 0 |
| E31 | TOTAL | `=SUM(E20:E30)` | 0 |
| F31 | TOTAL | `=(SUM(F21:F30))` | 0 |
| G31 | TOTAL | `=(SUM(G21:G30))` | 0 |
| H31 | TOTAL | `=(SUM(H21:H30)*6)/12` | 4.166666667 |
| I31 | TOTAL | `=(SUM(I21:I30)*2)/12` | -2.708333333 |
| J31 | TOTAL | `=(SUM(J21:J30)*4)/12` | -5.416666667 |
| N31 | TOTAL | `=SUM(N21:N30)` | 0 |
| O31 | TOTAL | `=SUM(O21:O30)` | 0 |
| P31 | TOTAL | `=SUM(P21:P30)` | 0 |
| V31 | TOTAL | `=SUM(V21:V30)` | 0 |
| W31 | TOTAL | `=SUM(W21:W30)` | 0 |
| X31 | TOTAL | `=SUM(X21:X30)` | 0 |
| Y31 | TOTAL | `=SUM(Y21:Y30)` | 0 |
| D32 | GRAND TOTAL | `=(D16+D31)` | 0 |
| E32 | GRAND TOTAL | `=(E16+E31)` | 0 |
| I32 | JALI SQ.FT | `=((E16)/2+(E31)/3)` | 0 |
| N32 | JALI SQ.FT | `=(N16+N31)` | 0 |
| O32 | JALI SQ.FT | `=(O16+O31)` | 0 |
| P32 | JALI SQ.FT | `=(P16+P31)` | 0 |
| W32 | JALI SQ.FT | `=(W16+W31)` | 0 |
| X32 | JALI SQ.FT | `=(X16+X31)` | 0 |
| Y32 | JALI SQ.FT | `=(Y16+Y31)` | 0 |
| B36 | H | `=X32` | 0 |
| D36 | H | `=(B36/12)*C36` | 0 |
| F36 | H | `=(B36*E36)` | 0 |
| B37 | I/L | `=Y32` | 0 |
| D37 | I/L | `=(B37/12)*C37` | 0 |
| F37 | I/L | `=(B37*E37)` | 0 |
| B38 | B | `=W32` | 0 |
| D38 | B | `=(B38/12)*C38` | 0 |
| F38 | B | `=(B38*E38)` | 0 |
| J38 | TOTAL SQ.FT | `=E32` | 0 |
| B39 | 2 B + M | `=F16` | 0 |
| D39 | 2 B + M | `=(B39/12)*C39` | 0 |
| F39 | 2 B + M | `=(B39*E39)` | 0 |
| B40 | 2 T + M | `=G16` | 0 |
| D40 | 2 T + M | `=(B40/12)*C40` | 0 |
| F40 | 2 T + M | `=(B40*E40)` | 0 |
| J40 | RATE | `=(J42/J38)` | #DIV/0! |
| B41 | 3 B + M | `=F31` | 0 |
| D41 | 3 B + M | `=(B41/12)*C41` | 0 |
| F41 | 3 B + M | `=(B41*E41)` | 0 |
| B42 | 3T +M | `=G31` | 0 |
| D42 | 3T +M | `=(B42/12)*C42` | 0 |
| F42 | 3T +M | `=(B42*E42)` | 0 |
| J42 | TOTAL AMOUNT | `=(AM1+SUM(AI46:AI51))` | 0 |
| D43 | TOTAL WEIGHT | `=SUM(D36:D42)` | 0 |
| F43 | COATING AMOUNT | `=SUM(F36:F42)` | 0 |
| D44 | RATE | `=AH47` | 425 |
| D45 | AMOUNT | `=(D43*D44)` | 0 |
| AI46 | PROFIT | `=(E32*AH46)` | 0 |
| AJ46 | PROFIT | `=(AI46/E32)` | #DIV/0! |
| AI47 | ALUMINIUM | `=D45` | 0 |
| AJ47 | ALUMINIUM | `=(AI47/E32)` | #DIV/0! |
| C48 | TOTAL SQ.FT | `=N32` | 0 |
| AI48 | GLASS | `=C50` | 0 |
| AJ48 | GLASS | `=(AI48/E32)` | #DIV/0! |
| C49 | RATE | `=AH48` | 56 |
| AI49 | LABOUR | `=(AH49*E32)` | 0 |
| AJ49 | LABOUR | `=(AI49/E32)` | #DIV/0! |
| C50 | AMOUNT | `=(C48*C49)` | 0 |
| AI50 | COATING | `=F43` | 0 |
| AJ50 | COATING | `=(AI50/E32)` | #DIV/0! |
| AI51 | ACCESSORIES | `=(D63)` | 0 |
| AJ51 | ACCESSORIES | `=(AI51/E32)` | #DIV/0! |
| AI52 | TOTAL | `=SUM(AI46:AI51)` | 0 |
| D54 | LOCK | `=(D32*2*C54)` | 0 |
| D55 | BEARING | `=((D16*6)+(D31*8))*C55` | 0 |
| D56 | WOOL PLY | `=(P16+P31)*C56` | 0 |
| D57 | RUBBER | `=(O32*C57)/45` | 0 |
| D58 | ANGLE | `=(D32*4*C58)` | 0 |
| D59 | SCREW | `=(D32*C59)` | 0 |
| D60 | PVC PATTI | `=(C60*Z16)` | 0 |
| D61 | JALI | `=(C61*I32)` | 0 |
| D62 | SILICON | `=(D32*C62)` | 0 |
| D63 | AMOUNT | `=SUM(D54:D62)` | 0 |

## Parameters (numeric constants read by formulas)

These become per-user, editable, category-specific parameters/rates.

| Cell | Label | Default |
|---|---|---|
| AL1 | PROFIT | 50.0 |
| C36 | H | 2.0 |
| E36 | H | 13.0 |
| C37 | I/L | 2.2 |
| E37 | I/L | 14.0 |
| C38 | B | 2.0 |
| E38 | B | 13.0 |
| C39 | 2 B + M | 3.0 |
| E39 | 2 B + M | 25.5 |
| C40 | 2 T + M | 2.6 |
| E40 | 2 T + M | 24.0 |
| C41 | 3 B + M | 4.4 |
| E41 | 3 B + M | 35.0 |
| C42 | 3T +M | 4.0 |
| E42 | 3T +M | 32.0 |
| AH46 | PROFIT | 30.0 |
| AH47 | ALUMINIUM | 425.0 |
| AH48 | GLASS | 56.0 |
| AH49 | LABOUR | 30.0 |
| C54 | LOCK | 75.0 |
| C55 | BEARING | 28.0 |
| C56 | WOOL PLY | 0.5 |
| C57 | RUBBER | 105.0 |
| C58 | ANGLE | 0.0 |
| C59 | SCREW | 15.0 |
| C60 | PVC PATTI | 3.88 |
| C61 | JALI | 35.0 |
| C62 | SILICON | 15.0 |
