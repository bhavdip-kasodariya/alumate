/**
 * Excel labels that have a translation. Everything else is shown exactly as written in the sheet.
 * "HIREN MARGIN" is shown as plain "Margin" (display only: the calculation is untouched).
 */
const TRANSLATED = new Set<string>([
  'ALUMINIUM',
  'ALUM',
  'GLASS',
  'SHEET',
  'COATING',
  'ACCESSORIES',
  'LABOUR',
  'PROFIT',
  'HIREN MARGIN',
  'TOTAL WEIGHT',
]);

export type ExcelLabelKey =
  | 'excelLabels.ALUMINIUM'
  | 'excelLabels.ALUM'
  | 'excelLabels.GLASS'
  | 'excelLabels.SHEET'
  | 'excelLabels.COATING'
  | 'excelLabels.ACCESSORIES'
  | 'excelLabels.LABOUR'
  | 'excelLabels.PROFIT'
  | 'excelLabels.HIREN_MARGIN'
  | 'excelLabels.TOTAL_WEIGHT';

/** Translation key for an Excel label, or null if it should be shown as-is. */
export function excelLabelKey(label: string): ExcelLabelKey | null {
  const upper = label.trim().toUpperCase();
  return TRANSLATED.has(upper)
    ? (`excelLabels.${upper.replace(/ /g, '_')}` as ExcelLabelKey)
    : null;
}
