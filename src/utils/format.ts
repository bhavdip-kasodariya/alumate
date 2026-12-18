/**
 * Central number, currency and measurement formatting.
 *
 * Rules (product decisions):
 *  - Latin digits in every language (changing language never changes numbers).
 *  - Indian digit grouping: 12,34,567.50
 *  - Currency INR (rupee sign), lengths in inches, areas in sq.ft, weight in kg.
 * Formatting is display-only; calculations always use unrounded numbers.
 */

/** Round half away from zero at `decimals`, free of binary float artefacts. */
export function roundHalfAwayFromZero(value: number, decimals: number): number {
  const sign = value < 0 ? -1 : 1;
  const shifted = Number(`${Math.abs(value)}e${decimals}`);
  return sign * Number(`${Math.round(shifted)}e-${decimals}`);
}

function groupIndian(integerPart: string): string {
  if (integerPart.length <= 3) {
    return integerPart;
  }
  const lastThree = integerPart.slice(-3);
  const rest = integerPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${lastThree}`;
}

export function formatNumber(
  value: number,
  decimals = 2,
  options: { trimZeros?: boolean } = {},
): string {
  if (!Number.isFinite(value)) {
    return '-';
  }
  const rounded = roundHalfAwayFromZero(value, decimals);
  const negative = rounded < 0;
  const [intPart = '0', fraction = ''] = Math.abs(rounded)
    .toFixed(decimals)
    .split('.');
  let fractionPart = fraction;
  if (options.trimZeros) {
    fractionPart = fraction.replace(/0+$/, '');
  }
  const body = groupIndian(intPart) + (fractionPart ? `.${fractionPart}` : '');
  return negative && Number(body.replace(/,/g, '')) !== 0 ? `-${body}` : body;
}

export const CURRENCY_SYMBOL = '\u20B9';

export function formatCurrency(value: number, decimals = 2): string {
  const text = formatNumber(Math.abs(value), decimals);
  const sign = roundHalfAwayFromZero(value, decimals) < 0 ? '-' : '';
  return `${sign}${CURRENCY_SYMBOL}${text}`;
}

/** Inches, trailing zeros trimmed: 36, 36.5, 36.25 */
export function formatInches(value: number): string {
  return `${formatNumber(value, 3, { trimZeros: true })}"`;
}

export function formatSqFt(value: number): string {
  return `${formatNumber(value, 2)} sq.ft`;
}

export function formatKg(value: number): string {
  return `${formatNumber(value, 2)} kg`;
}

/**
 * Parses user-typed decimal text ("36", "36.5", "36,5") into a number.
 * Returns null for empty or non-numeric input.
 */
export function parseDecimal(text: string): number | null {
  const normalised = text.trim().replace(',', '.');
  if (normalised === '' || !/^-?\d*\.?\d+$|^-?\d+\.$/.test(normalised)) {
    return null;
  }
  const value = Number(normalised);
  return Number.isFinite(value) ? value : null;
}

/** dd/mm/yyyy (numeric, language independent) from an ISO date string or Date. */
export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}
