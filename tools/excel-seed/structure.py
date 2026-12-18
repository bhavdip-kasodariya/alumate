"""Detect input blocks and parameter cells of the reference workbook (read-only).

Input block  = consecutive rows whose first input columns are plain constants/blank
               while the same row carries formulas (one window/door per row).
Parameter    = numeric constant cell that is referenced by at least one formula
               and is not inside an input block (rates, factors, per-foot weights...).
"""
import json, re, sys
import openpyxl
from openpyxl.formula import Tokenizer
from openpyxl.utils import range_boundaries, get_column_letter, column_index_from_string

REF = re.compile(r"^\$?([A-Z]{1,3})\$?(\d+)$")

def refs_of(formula):
    out = set()
    for t in Tokenizer(formula).items:
        if t.type == "OPERAND" and t.subtype == "RANGE":
            v = t.value.replace("$", "")
            if ":" in v:
                try:
                    c1, r1, c2, r2 = range_boundaries(v)
                except Exception:
                    continue
                for r in range(r1, r2 + 1):
                    for c in range(c1, c2 + 1):
                        out.add(f"{get_column_letter(c)}{r}")
            elif REF.match(v):
                out.add(v)
    return out

def analyse(path):
    wb = openpyxl.load_workbook(path)
    result = {}
    for ws in wb:
        formulas = {}
        consts = {}
        for row in ws.iter_rows():
            for c in row:
                if c.value is None:
                    continue
                if isinstance(c.value, str) and c.value.startswith("="):
                    formulas[c.coordinate] = c.value
                elif isinstance(c.value, (int, float)) and not isinstance(c.value, bool):
                    consts[c.coordinate] = c.value
        referenced = set()
        for f in formulas.values():
            referenced |= refs_of(f)
        # rows that hold formulas in column E..G and are item rows: detect by formulas referencing own row's B/C/D/A inputs
        rowinfo = {}
        for coord, f in formulas.items():
            m = REF.match(coord); col, r = m.group(1), int(m.group(2))
            own = {x for x in refs_of(f) if int(REF.match(x).group(2)) == r}
            rowinfo.setdefault(r, set()).update(own)
        result[ws.title] = dict(formulas=formulas, consts=consts, referenced=referenced, rowinfo=rowinfo)
    return wb, result

if __name__ == "__main__":
    wb, res = analyse(sys.argv[1])
    for name, d in res.items():
        # candidate input cells: referenced-by-formula cells in same row that are blank or constant, columns A-E
        cand = {}
        for r, own in d["rowinfo"].items():
            for x in own:
                col = REF.match(x).group(1)
                if x not in d["formulas"] and column_index_from_string(col) <= 5:
                    cand.setdefault(col, []).append(r)
        print(name, {k: (min(v), max(v), len(v)) for k, v in sorted(cand.items())})
