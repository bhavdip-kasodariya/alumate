/**
 * Input limits for the measurement form. ASSUMPTION (not from Excel, which accepts anything):
 * generous bounds that only stop typing mistakes. Excel formulas run unchanged for any value in range.
 */
export const MEASUREMENT_LIMITS = {
  sizeMin: 1, // inches
  sizeMax: 1000, // inches
  qtyMin: 1,
  qtyMax: 9999,
} as const;
