#!/usr/bin/env python3
"""Check that LibreOffice recalculates the reference workbook exactly like Excel did.

Excel's own cached results (stored in the original file) are compared with a full
LibreOffice recalculation of a copy whose cached values were stripped.
Usage: python3 calibrate_oracle.py <original.xlsx>      Requires openpyxl + soffice.
"""
import os, subprocess, sys, tempfile
import openpyxl

def main(original):
    excel = openpyxl.load_workbook(original, data_only=True)
    with tempfile.TemporaryDirectory() as tmp:
        stripped = os.path.join(tmp, "stripped.xlsx")
        openpyxl.load_workbook(original).save(stripped)  # drops cached values
        out = os.path.join(tmp, "out")
        subprocess.run(["soffice", "--headless", "--calc", "--convert-to", "xlsx:Calc MS Excel 2007 XML",
                        "--outdir", out, stripped], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        lo = openpyxl.load_workbook(os.path.join(out, "stripped.xlsx"), data_only=True)
        cells = diffs = 0
        for ws in excel:
            for row in ws.iter_rows():
                for c in row:
                    if c.value is None:
                        continue
                    cells += 1
                    x, o = c.value, lo[ws.title][c.coordinate].value
                    same = (abs(x - o) <= 1e-9 * max(1, abs(x))) if isinstance(x, (int, float)) and isinstance(o, (int, float)) else x == o
                    if not same:
                        diffs += 1
                        print("DIFF", ws.title, c.coordinate, repr(x), repr(o))
        print(f"cells compared: {cells}, differences: {diffs}")
        sys.exit(1 if diffs else 0)

if __name__ == "__main__":
    main(sys.argv[1])
