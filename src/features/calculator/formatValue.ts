import type { CellValue } from '@/core/calculation';
import {
  formatCurrency,
  formatKg,
  formatNumber,
  formatSqFt,
} from '@/utils/format';

/** True when the engine returned an Excel error such as "#DIV/0!". */
export const isCalcError = (
  v: CellValue | undefined,
): v is Exclude<CellValue, number> => typeof v === 'string';

export type ValueKind = 'currency' | 'sqft' | 'kg' | 'number';

/** Display text for a calculated value; null when it is an error (caller shows "not calculated"). */
export function formatCellValue(
  v: CellValue | undefined,
  kind: ValueKind,
): string | null {
  if (v === undefined || isCalcError(v)) {
    return null;
  }
  switch (kind) {
    case 'currency':
      return formatCurrency(v);
    case 'sqft':
      return formatSqFt(v);
    case 'kg':
      return formatKg(v);
    default:
      return formatNumber(v, 2, { trimZeros: true });
  }
}
