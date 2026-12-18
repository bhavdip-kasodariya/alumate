#!/usr/bin/env python3
"""Generate Excel-parity test fixtures for the AluMate calculation engine.

The ORIGINAL workbook is never modified. For every test set this script:
  1. loads a fresh in-memory copy of the original workbook,
  2. writes the input values (and optional parameter/rate overrides) into the copy,
  3. saves the copy to a temp folder (cached values dropped, so LibreOffice must recalculate),
  4. recalculates it headlessly with LibreOffice,
  5. records every formula cell's result as the expected value.

LibreOffice was calibrated against Excel's own cached values first
(see tools/excel-seed/calibrate_oracle.py): 7,606 cells, 0 differences.

Usage:
  python3 generate_fixtures.py <original.xlsx> <output_dir>
Requires: openpyxl, LibreOffice (soffice on PATH). Deterministic: fixed RNG seed.
"""
import hashlib, json, os, random, re, shutil, subprocess, sys, tempfile
import openpyxl
from openpyxl.formula import Tokenizer
from openpyxl.utils import range_boundaries, get_column_letter

SEED = 20241218
TOLERANCE = 1e-9

# sheet -> (input columns [length, height, qty], [(first_row, last_row, block_label), ...])
SHEETS = {
    "DOMAL": (("C", "D", "E"), [(6, 20, "2 TRACK"), (26, 35, "3 TRACK"), (41, 49, "4 TRACK")]),
    "DOMAL MOSQUITO": (("B", "C", "D"), [(7, 21, "2 TRACK + MACHHAR"), (27, 36, "3 TRACK + MACHHAR")]),
    "R 40": (("B", "C", "D"), [(5, 14, "SINGLE OPENABLE"), (19, 28, "DOUBLE OPENABLE")]),
    "60 MM": (("B", "C", "D"), [(6, 17, "2 TRACK"), (23, 32, "3 TRACK"), (38, 47, "4 TRACK")]),
    "60 MM MOSQUITO": (("B", "C", "D"), [(6, 15, "2 TRACK + MACHHAR"), (21, 30, "3 TRACK + MACHHAR")]),
    "38 MM": (("B", "C", "D"), [(6, 15, "2 TRACK"), (21, 30, "3 TRACK"), (36, 45, "4 TRACK")]),
    "SLIM 29 MM V VENTO": (("B", "C", "D"), [(6, 20, "2 TRACK"), (26, 36, "3 TRACK")]),
    "42 MM GULF SERIES": (("B", "C", "D"), [(6, 20, "2 TRACK"), (26, 36, "3 TRACK")]),
    "3x1 DOOR": (("B", "C", "D"), [(4, 18, "DOOR")]),
    "2 X 1 DOOR": (("B", "C", "D"), [(4, 18, "DOOR")]),
    "VADRAJ FIX": (("B", "C", "D"), [(4, 23, "FIX")]),
}
DOORS = {"3x1 DOOR", "2 X 1 DOOR"}

SET_DESCRIPTIONS = [
    "excel_original: inputs exactly as stored in the workbook",
    "typical_small: 2-3 items per block, whole-inch sizes, small quantities",
    "typical_mixed: about half the rows, fractional sizes, mixed quantities",
    "full_capacity: every row of every block filled",
    "boundaries: sizes on rounding/min-area edges (3, 6, 6.01, 36, 36.01...), qty 0 and 1",
    "rates_changed: typical_mixed inputs with every rate/parameter overridden",
    "rates_changed_full: full_capacity inputs with different rate/parameter overrides",
    "single_block: only the first block used, others empty",
]

REF = re.compile(r"^\$?([A-Z]{1,3})\$?(\d+)$")


def referenced_cells(formula):
    out = set()
    for t in Tokenizer(formula).items:
        if t.type == "OPERAND" and t.subtype == "RANGE":
            v = t.value.replace("$", "")
            if ":" in v:
                c1, r1, c2, r2 = range_boundaries(v)
                for r in range(r1, r2 + 1):
                    for c in range(c1, c2 + 1):
                        out.add(f"{get_column_letter(c)}{r}")
            elif REF.match(v):
                out.add(v)
    return out


def input_cells(sheet):
    cols, blocks = SHEETS[sheet]
    return {f"{c}{r}" for (a, b, _) in blocks for r in range(a, b + 1) for c in cols}


def parameter_cells(ws, sheet):
    """Numeric constants that some formula reads and that are not item inputs."""
    inputs = input_cells(sheet)
    used = set()
    for row in ws.iter_rows():
        for c in row:
            if isinstance(c.value, str) and c.value.startswith("="):
                used |= referenced_cells(c.value)
    params = {}
    for coord in sorted(used, key=lambda x: (int(REF.match(x).group(2)), REF.match(x).group(1))):
        v = ws[coord].value
        if coord in inputs:
            continue
        if isinstance(v, (int, float)) and not isinstance(v, bool):
            params[coord] = v
    return params


def rnd_size(rng, lo, hi):
    mode = rng.random()
    if mode < 0.5:
        return float(rng.randint(int(lo), int(hi)))
    if mode < 0.85:
        return round(rng.randint(int(lo * 4), int(hi * 4)) / 4, 2)
    return round(rng.uniform(lo, hi), 2)


def dims_for(sheet):
    if sheet in DOORS:
        return (24, 42), (72, 84)
    if sheet == "VADRAJ FIX":
        return (12, 96), (12, 96)
    if sheet == "R 40":
        return (18, 60), (24, 72)
    return (30, 120), (30, 90)


def make_items(sheet, rng, fill, qty_max, only_first_block=False):
    """Return {cell: value} for input cells. fill = fraction (0..1) of rows used per block."""
    cols, blocks = SHEETS[sheet]
    (wlo, whi), (hlo, hhi) = dims_for(sheet)
    cells = {}
    for bi, (a, b, _) in enumerate(blocks):
        n_rows = b - a + 1
        if only_first_block and bi > 0:
            used = 0
        elif fill >= 1:
            used = n_rows
        else:
            used = max(1, round(n_rows * fill))
        for k in range(n_rows):
            r = a + k
            if k < used:
                cells[f"{cols[0]}{r}"] = rnd_size(rng, wlo, whi)
                cells[f"{cols[1]}{r}"] = rnd_size(rng, hlo, hhi)
                cells[f"{cols[2]}{r}"] = rng.randint(1, qty_max)
            else:
                cells[f"{cols[0]}{r}"] = None
                cells[f"{cols[1]}{r}"] = None
                cells[f"{cols[2]}{r}"] = 0 if sheet in DOORS else None
    return cells


BOUNDARY_SIZES = [2.5, 3, 3.01, 5.99, 6, 6.01, 12, 35.99, 36, 36.01, 41.5, 47.99, 48, 72, 96.5, 120, 0.5, 18.375]


def make_boundaries(sheet, rng):
    cols, blocks = SHEETS[sheet]
    cells = {}
    for (a, b, _) in blocks:
        for k in range(b - a + 1):
            r = a + k
            if k < len(BOUNDARY_SIZES) // 2 and k < (b - a + 1):
                w = BOUNDARY_SIZES[(k * 2) % len(BOUNDARY_SIZES)]
                h = BOUNDARY_SIZES[(k * 2 + 1 + k) % len(BOUNDARY_SIZES)]
                # keep a handful of "normal" rows so totals are not dominated by degenerate cuts
                if k % 3 == 2:
                    w, h = rnd_size(rng, 40, 100), rnd_size(rng, 40, 80)
                q = [1, 0, 2, 1, 3][k % 5]
                cells[f"{cols[0]}{r}"], cells[f"{cols[1]}{r}"], cells[f"{cols[2]}{r}"] = w, h, q
            else:
                cells[f"{cols[0]}{r}"] = None
                cells[f"{cols[1]}{r}"] = None
                cells[f"{cols[2]}{r}"] = 0 if sheet in DOORS else None
    return cells


def override_params(params, rng):
    out = {}
    for coord, v in params.items():
        if v == 0:
            out[coord] = rng.choice([10, 15, 25, 40, 60])
        elif float(v).is_integer() and v >= 20:
            out[coord] = float(round(v * rng.uniform(0.75, 1.35)))
        else:
            out[coord] = round(v * rng.uniform(0.75, 1.35), 2)
    return out


def build_sets(wb_path):
    wb = openpyxl.load_workbook(wb_path)
    plan = {}
    for sheet in SHEETS:
        ws = wb[sheet]
        rng = random.Random(f"{SEED}:{sheet}")
        params = parameter_cells(ws, sheet)
        original_inputs = {c: ws[c].value for c in input_cells(sheet)}
        sets = [
            (original_inputs, {}),
            (make_items(sheet, rng, 0.2, 4), {}),
            (make_items(sheet, rng, 0.5, 10), {}),
            (make_items(sheet, rng, 1.0, 20), {}),
            (make_boundaries(sheet, rng), {}),
        ]
        sets.append((make_items(sheet, rng, 0.5, 10), override_params(params, rng)))
        sets.append((make_items(sheet, rng, 1.0, 20), override_params(params, rng)))
        sets.append((make_items(sheet, rng, 0.5, 8, only_first_block=True), {}))
        plan[sheet] = dict(params=params, sets=sets)
    return plan


def recalc(xlsx_in, out_dir):
    subprocess.run(
        ["soffice", "--headless", "--calc", "--convert-to", "xlsx:Calc MS Excel 2007 XML", "--outdir", out_dir, xlsx_in],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    return os.path.join(out_dir, os.path.basename(xlsx_in))


def main(original, out_dir, corrected=False):
    """corrected=True: apply the APPROVED corrections (corrections.py) to the in-memory copies and write
    fixtures only for the affected sheets. The original workbook and the default output are untouched."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from corrections import corrected_sheets, corrections_for
    os.makedirs(out_dir, exist_ok=True)
    sha = hashlib.sha256(open(original, "rb").read()).hexdigest()
    plan = build_sets(original)
    n_sets = len(SET_DESCRIPTIONS)
    results = {s: [] for s in SHEETS}
    with tempfile.TemporaryDirectory() as tmp:
        for k in range(n_sets):
            wb = openpyxl.load_workbook(original)  # fresh copy each time; original untouched
            for sheet in SHEETS:
                ws = wb[sheet]
                if corrected:
                    for _id, cell, _old, new in corrections_for(sheet, {c.coordinate: c.value for row in ws.iter_rows() for c in row if isinstance(c.value, str)}):
                        ws[cell].value = new
                inputs, overrides = plan[sheet]["sets"][k]
                for coord, v in inputs.items():
                    ws[coord].value = v
                for coord, v in overrides.items():
                    ws[coord].value = v
            src = os.path.join(tmp, f"set{k}.xlsx")
            wb.save(src)
            calc_dir = os.path.join(tmp, f"calc{k}")
            os.makedirs(calc_dir)
            calc = openpyxl.load_workbook(recalc(src, calc_dir), data_only=True)
            formulas = openpyxl.load_workbook(src)
            for sheet in SHEETS:
                wsf, wsv = formulas[sheet], calc[sheet]
                expected = {}
                for row in wsf.iter_rows():
                    for c in row:
                        if isinstance(c.value, str) and c.value.startswith("="):
                            v = wsv[c.coordinate].value
                            expected[c.coordinate] = 0 if v is None else v
                inputs, overrides = plan[sheet]["sets"][k]
                results[sheet].append({
                    "id": f"{sheet.lower().replace(' ', '_')}__set{k}",
                    "description": SET_DESCRIPTIONS[k],
                    "inputs": inputs,
                    "parameterOverrides": overrides,
                    "expected": expected,
                })
    for sheet in SHEETS:
        if corrected and sheet not in corrected_sheets():
            continue
        slug = sheet.lower().replace(" ", "_")
        doc = {
            "sheet": sheet,
            "inputColumns": dict(zip(("length", "height", "qty"), SHEETS[sheet][0])),
            "blocks": [{"firstRow": a, "lastRow": b, "label": l} for a, b, l in SHEETS[sheet][1]],
            "parameterDefaults": plan[sheet]["params"],
            "tolerance": TOLERANCE,
            "sourceWorkbookSha256": sha,
            "approvedCorrections": corrected,
            "fixtures": results[sheet],
        }
        with open(os.path.join(out_dir, f"{slug}.fixtures.json"), "w") as f:
            json.dump(doc, f, separators=(",", ":"), sort_keys=True)
    print(f"wrote {len([s for s in SHEETS if not corrected or s in corrected_sheets()])} fixture files x {n_sets} sets to {out_dir}")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--corrected"]
    if len(args) != 2:
        sys.exit(__doc__ + "\n  Add --corrected to apply the approved corrections (corrections.py) and write only the affected sheets.")
    main(args[0], args[1], corrected="--corrected" in sys.argv)
