# tools/excel-seed

Python helpers that read the reference workbook. They never write to it.

| Script | Purpose |
|---|---|
| `calibrate_oracle.py` | Confirms LibreOffice recalculates the workbook exactly like Excel did. |
| `generate_fixtures.py` | Builds the Excel-parity fixtures in `tests/fixtures/excel/`. |
| `generate_mapping_docs.py` | Writes `docs/excel-mapping/*.md` from the workbook. |
| `structure.py` | Exploratory analysis helper used while mapping blocks and parameters. |

Setup: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt` and `brew install --cask libreoffice`.
Phase 3 will add the script that generates `supabase/seed.sql` from the same workbook.
