"""Corrections to the original workbook that the product owner has APPROVED in writing.

Everything else in the workbook is reproduced exactly as Excel computes it. The original file is
never modified: corrections are applied to in-memory copies (fixtures) and to the exported rules.
Each correction records the original and the updated formula so both stay documented and testable.
"""
import re

RULE_VERSION_WITH_CORRECTIONS = 2

I21_SHEETS = ("SLIM 29 MM V VENTO", "42 MM GULF SERIES")
# Totals row of the 3 TRACK block (rows 26-36): "=SUM(E26:E35)" must also include row 36.
_I21 = re.compile(r"^=SUM\(([A-Z]+)26:\1(35)\)$")

CORRECTIONS = {
    "I-21": {
        "description": (
            "3 TRACK block has 11 rows (26-36) but the totals in row 37 summed rows 26-35, so an item in "
            "row 36 was not billed. Totals now include row 36. Approved by the product owner."
        ),
        "sheets": I21_SHEETS,
    }
}


def corrections_for(sheet, formulas):
    """Return [(id, cell, original, updated)] for a sheet; formulas is {cell: '=...'} (original)."""
    changes = []
    if sheet in I21_SHEETS:
        for cell, f in formulas.items():
            if cell.endswith("37") and cell[:-2].isalpha() and isinstance(f, str):
                m = _I21.match(f)
                if m:
                    changes.append(("I-21", cell, f, f"=SUM({m.group(1)}26:{m.group(1)}36)"))
    return changes


def corrected_sheets():
    return sorted({s for c in CORRECTIONS.values() for s in c["sheets"]})
