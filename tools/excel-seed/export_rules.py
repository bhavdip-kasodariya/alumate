#!/usr/bin/env python3
"""Export each worksheet as a calculation rule definition (JSON) for the AluMate engine.

The engine evaluates a rule exactly like the sheet: every formula cell is kept verbatim
(without the leading '='), inputs and parameters are plain cells. Nothing is simplified.

Usage: python3 export_rules.py <original.xlsx> <output_dir>
Output: <output_dir>/<slug>.rule.json  (supabase/seed/rules/ in this repo)
"""
import hashlib, json, os, re, sys
import openpyxl

sys.path.insert(0, os.path.dirname(__file__))
from generate_fixtures import SHEETS, parameter_cells  # noqa: E402
from generate_mapping_docs import header_for, is_formula, label_for  # noqa: E402
from corrections import CORRECTIONS, RULE_VERSION_WITH_CORRECTIONS, corrections_for  # noqa: E402


def slug(sheet):
    return sheet.lower().replace(" ", "_")


def quotation_cells(sheet, outputs, formulas):
    """The cell pair behind each sheet's 'RATE = (amount / sq.ft)' line: amount, billing sq.ft, rate."""
    found = []
    for o in outputs:
        m = re.fullmatch(r"\(([A-Z]+\d+)/([A-Z]+\d+)\)", formulas[o["cell"]])
        if m and o["label"].strip().upper().startswith("RATE"):
            found.append({"rate": o["cell"], "amount": m.group(1), "sqft": m.group(2)})
    if len(found) != 1:
        sys.exit(f"{sheet}: expected exactly one RATE=(amount/sqft) cell, found {found}")
    return found[0]


COST_LABELS = {"ALUM", "ALUMINIUM", "SHEET", "GLASS", "COATING", "ACCESSORIES", "LABOUR", "PROFIT", "HIREN MARGIN"}
_RANGE = re.compile(r"([A-Z]+)(\d+):([A-Z]+)(\d+)")
_REF = re.compile(r"(?<![A-Z:])([A-Z]{1,3}[1-9]\d*)(?![\d(:A-Z])")


def _col_index(letters):
    n = 0
    for ch in letters:
        n = n * 26 + ord(ch) - 64
    return n


def _col_letters(n):
    out = ""
    while n:
        n, r = divmod(n - 1, 26)
        out = chr(65 + r) + out
    return out


def _precedents(formula):
    found = set()
    for c1, r1, c2, r2 in _RANGE.findall(formula):
        for c in range(_col_index(c1), _col_index(c2) + 1):
            for r in range(int(r1), int(r2) + 1):
                found.add(f"{_col_letters(c)}{r}")
    found |= set(_REF.findall(formula))
    return found


def summary_cells(ws, quotation, formulas, item_columns, block_rows):
    """Cost lines shown on the summary screen: labelled cost cells (ALUMINIUM, GLASS, LABOUR, PROFIT ...)
    that feed the sheet's final amount (up to 3 steps back), plus the total aluminium weight cell.
    Display metadata only: it never changes a formula."""
    level, reached, depth_of = {quotation["amount"]}, set(), {}
    for depth in range(1, 6):
        level = {p for c in level for p in _precedents(formulas[c]) if p in formulas}
        for c in level:
            depth_of.setdefault(c, depth)
        reached |= level
    cost, weight = [], None
    for cell in sorted(reached, key=lambda c: (_col_index(re.sub(r"\d", "", c)), int(re.sub(r"\D", "", c)))):
        if re.sub(r"\d", "", cell) in item_columns and int(re.sub(r"\D", "", cell)) in block_rows:
            continue
        label = label_for(ws, cell).strip()
        if label.upper() in COST_LABELS and depth_of[cell] <= 3:
            cost.append({"cell": cell, "label": label})
        elif label.upper() == "TOTAL WEIGHT" and weight is None:
            weight = {"cell": cell, "label": label}
    return {"costLines": cost, "weight": weight}


def main(original, out_dir):
    sha = hashlib.sha256(open(original, "rb").read()).hexdigest()
    wb = openpyxl.load_workbook(original)
    os.makedirs(out_dir, exist_ok=True)
    for sheet, (cols, blocks) in SHEETS.items():
        ws = wb[sheet]
        block_rows = {r for a, b, _ in blocks for r in range(a, b + 1)}
        formulas, outputs, columns = {}, [], {}
        for row in ws.iter_rows():
            for c in row:
                if not is_formula(c.value):
                    continue
                formulas[c.coordinate] = c.value[1:]
                if c.row in block_rows:
                    columns.setdefault(c.column_letter, header_for(ws, c.column_letter, blocks[0][0]))
                else:
                    outputs.append({"cell": c.coordinate, "label": label_for(ws, c.coordinate)})
        # Item columns = columns with a formula in every row of some block (side tables have fewer rows).
        item_columns = {
            col for col in columns
            if any(all(f"{col}{r}" in formulas for r in range(a, b + 1)) for a, b, _ in blocks)
        }
        changes = corrections_for(sheet, {k: "=" + v for k, v in formulas.items()})
        for _id, cell, _old, new in changes:
            formulas[cell] = new[1:]
        summary = summary_cells(ws, quotation_cells(sheet, outputs, formulas), formulas, item_columns, block_rows)
        params = [{"cell": k, "label": label_for(ws, k), "default": v}
                  for k, v in parameter_cells(ws, sheet).items()]
        doc = {
            "key": slug(sheet), "sheet": sheet,
            "ruleVersion": RULE_VERSION_WITH_CORRECTIONS if changes else 1, "sourceWorkbookSha256": sha,
            "inputColumns": dict(zip(("length", "height", "qty"), cols)),
            # maxItems = how many items the app lets the user add to the block (data, not UI code). It can be
            # lowered here; raising it above the row count needs a rule version with more rows.
            "blocks": [{"label": l, "firstRow": a, "lastRow": b, "maxItems": b - a + 1} for a, b, l in blocks],
            "corrections": [
                {"id": i, "description": CORRECTIONS[i]["description"], "cell": c,
                 "original": o[1:], "updated": n[1:]} for i, c, o, n in changes],
            "quotation": quotation_cells(sheet, outputs, formulas), "summary": summary,
            "parameters": params, "columns": columns, "outputs": outputs, "formulas": formulas,
        }
        with open(os.path.join(out_dir, f"{slug(sheet)}.rule.json"), "w") as f:
            json.dump(doc, f, indent=1, sort_keys=True)
            f.write("\n")
        print(f"{sheet}: {len(formulas)} formulas, {len(params)} parameters")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
