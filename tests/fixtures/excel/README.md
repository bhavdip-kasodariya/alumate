# Excel parity fixtures

Expected values for the calculation engine, produced by recalculating a **copy** of the reference workbook
(`docs/reference/Window-cotashin.original.xlsx`, SHA-256 `0854fc3ce60e3461ee28b4f7348fa9999f752d59e4a99805fa442673a3557898`) in LibreOffice.
The original is never modified.

- 11 files (one per sheet) x 8 input sets = 88 fixtures. Each fixture stores the item inputs, any parameter/rate overrides,
  and the expected value of **every formula cell** of that sheet (cell address -> value; errors as strings like `#DIV/0!`).
- Sets: original data, typical small, typical mixed, full capacity, boundaries (3, 6, 6.01, 36, 36.01...), rates changed (x2), single block.
- Tolerance for numeric comparison: 1e-9 relative.
- The 'original' set matches every value Excel stored in the file. 79 formula cells (R 40: 19, VADRAJ FIX: 60) are plain references to
  blank cells; Excel stored no value for them and the fixtures record 0, which is what Excel evaluates a blank reference to.
- Generated deterministically (fixed seed). Regenerate with:

      python3 tools/excel-seed/generate_fixtures.py docs/reference/Window-cotashin.original.xlsx tests/fixtures/excel

Why LibreOffice is trustworthy here: `tools/excel-seed/calibrate_oracle.py` recalculates the workbook and compares every stored Excel value:
7,606 cells, 0 differences (including negative `CEILING` and `#DIV/0!`).

These fixtures describe the **original** workbook. Approved corrections (docs/excel-corrections.md) have their own fixtures in
`tests/fixtures/excel-approved/`, generated with `generate_fixtures.py ... --corrected`.
