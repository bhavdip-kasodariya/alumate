import { parseDecimal } from '@/utils/format';

/** Text of each rate field being edited, by sheet cell (e.g. "S31"). */
export type RateDrafts = Record<string, string>;

export interface RateChange {
  cell: string;
  value: number;
}

export interface RateChanges {
  changes: RateChange[];
  /** Cells whose text is not a valid number (0 or more). */
  invalid: string[];
}

/** Compare typed text with the saved rates. Only cells that differ and parse cleanly are changes. */
export function collectRateChanges(
  saved: Record<string, number>,
  drafts: RateDrafts,
): RateChanges {
  const changes: RateChange[] = [];
  const invalid: string[] = [];
  for (const [cell, text] of Object.entries(drafts)) {
    const value = parseDecimal(text);
    if (value === null || value < 0) {
      invalid.push(cell);
    } else if (value !== saved[cell]) {
      changes.push({ cell, value });
    }
  }
  return { changes, invalid };
}
