#!/usr/bin/env python3
"""Generate docs/excel-mapping/*.md straight from the reference workbook (no hand transcription).

For every sheet: input blocks, per-item formulas (with row-position differences flagged),
totals / cost-summary cells with their labels, and the numeric parameters formulas read.

Usage: python3 generate_mapping_docs.py <original.xlsx> <output_dir>
"""
import os, re, sys
import openpyxl
from openpyxl.utils import column_index_from_string, get_column_letter

sys.path.insert(0, os.path.dirname(__file__))
from generate_fixtures import SHEETS, input_cells, parameter_cells  # noqa: E402

REF_OWN = re.compile(r"(?<![A-Za-z])\$?([A-Z]{1,2})\$?(\d+)(?!\d)")


def norm(formula, row):
    return REF_OWN.sub(lambda m: f"{m.group(1)}{{r}}" if int(m.group(2)) == row else m.group(0), formula)


def is_formula(v):
    return isinstance(v, str) and v.startswith("=")


def header_for(ws, col, first_row):
    parts = []
    for r in range(max(1, first_row - 5), first_row):
        v = ws[f"{col}{r}"].value
        if isinstance(v, str) and v.strip() and not is_formula(v):
            parts.append(v.strip())
    return " / ".join(parts)


def label_for(ws, coord):
    """Nearest text label to the left on the same row (or directly above for headings)."""
    c = ws[coord]
    for col in range(c.column - 1, 0, -1):
        v = ws.cell(c.row, col).value
        if isinstance(v, str) and v.strip() and not is_formula(v):
            return v.strip()
    return ""


def runs(items):
    """items: [(row, value)] -> [(first,last,value)] merging consecutive equal values."""
    out = []
    for r, v in items:
        if out and out[-1][2] == v and out[-1][1] == r - 1:
            out[-1] = (out[-1][0], r, v)
        else:
            out.append((r, r, v))
    return out


def md_escape(s):
    return str(s).replace("|", "\\|")


def sheet_doc(wb_f, wb_v, sheet):
    ws, wv = wb_f[sheet], wb_v[sheet]
    cols, blocks = SHEETS[sheet]
    inputs = input_cells(sheet)
    lines = [f"# {sheet}", "", "_Generated from `docs/reference/Window-cotashin.original.xlsx` by "
             "`tools/excel-seed/generate_mapping_docs.py`. Do not edit by hand._", ""]
    lines += ["## Input blocks", "", "| Block | Rows | Length | Height | Qty |", "|---|---|---|---|---|"]
    for a, b, label in blocks:
        lines.append(f"| {label} | {a}-{b} ({b - a + 1} rows) | {cols[0]} | {cols[1]} | {cols[2]} |")
    lines.append("")
    position_dependent = []
    for a, b, label in blocks:
        lines += [f"## Per-item formulas: {label} (rows {a}-{b})", "",
                  "| Col | Header | Formula (`{r}` = own row) | Rows |", "|---|---|---|---|"]
        # item columns end at Z; anything further right is the side quotation/rate table
        max_col = min(26, max((c.column for r in range(a, b + 1) for c in ws[r] if c.value is not None), default=1))
        for ci in range(1, max_col + 1):
            col = get_column_letter(ci)
            items = []
            for r in range(a, b + 1):
                v = ws[f"{col}{r}"].value
                if is_formula(v):
                    items.append((r, norm(v, r)))
            if not items:
                continue
            rr = runs(items)
            present = {r for r, _ in items}
            missing = [r for r in range(a, b + 1) if r not in present]
            hdr = header_for(ws, col, a)
            for first, last, f in rr:
                lines.append(f"| {col} | {md_escape(hdr)} | `{md_escape(f)}` | {first}-{last} |")
            flags = []
            if len(rr) > 1:
                flags.append("formula changes between rows")
            if missing:
                m = runs([(r, 1) for r in missing])
                flags.append("no formula on rows " + ", ".join(f"{x}-{y}" if x != y else str(x) for x, y, _ in m))
            if flags:
                position_dependent.append((label, col, hdr, "; ".join(flags)))
        lines.append("")
    if position_dependent:
        lines += ["## Position-dependent behaviour (reproduce exactly; see docs/excel-issues.md)", "",
                  "| Block | Col | Header | Observation |", "|---|---|---|---|"]
        for label, col, hdr, flag in position_dependent:
            lines.append(f"| {label} | {col} | {md_escape(hdr)} | {flag} |")
        lines.append("")
    block_rows = {r for a, b, _ in blocks for r in range(a, b + 1)}
    lines += ["## Totals, cost summary and quotation cells", "",
              "| Cell | Label | Formula | Value in original file |", "|---|---|---|---|"]
    for row in ws.iter_rows():
        for c in row:
            if is_formula(c.value) and c.row not in block_rows:
                val = wv[c.coordinate].value
                lines.append(f"| {c.coordinate} | {md_escape(label_for(ws, c.coordinate))} | "
                             f"`{md_escape(c.value)}` | {md_escape('' if val is None else val)} |")
    lines.append("")
    params = parameter_cells(ws, sheet)
    lines += ["## Parameters (numeric constants read by formulas)", "",
              "These become per-user, editable, category-specific parameters/rates.", "",
              "| Cell | Label | Default |", "|---|---|---|"]
    for coord, v in params.items():
        lines.append(f"| {coord} | {md_escape(label_for(ws, coord))} | {v} |")
    lines.append("")
    return "\n".join(lines)


def main(original, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    wb_f = openpyxl.load_workbook(original)
    wb_v = openpyxl.load_workbook(original, data_only=True)
    index = ["# Excel formula mapping", "",
             "One file per worksheet, generated from the reference workbook. "
             "Hand-written analysis is in `docs/excel-issues.md` and `docs/excel-analysis.md`.", "",
             "| Sheet | File |", "|---|---|"]
    for sheet in SHEETS:
        fname = sheet.lower().replace(" ", "_") + ".md"
        with open(os.path.join(out_dir, fname), "w") as f:
            f.write(sheet_doc(wb_f, wb_v, sheet))
        index.append(f"| {sheet} | [{fname}]({fname}) |")
    with open(os.path.join(out_dir, "README.md"), "w") as f:
        f.write("\n".join(index) + "\n")
    print("wrote", len(SHEETS) + 1, "files to", out_dir)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:3])
