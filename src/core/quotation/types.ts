/**
 * A quotation is a frozen snapshot. Everything the PDF needs is stored here (customer, business,
 * rates used, measurements, results), so a saved quotation never depends on today's categories,
 * rates or rules.
 */

/** One calculated cell: a number, or an Excel error such as "#DIV/0!". */
export type ResultValue = number | string;

export interface QuotationItem {
  designKey: string;
  designName: string;
  designNameGu: string | null;
  /** Settings for the parametric window drawing, kept so the PDF can redraw it later. */
  illustration: Record<string, unknown>;
  blockIndex: number;
  /** Sheet row the item was calculated in. */
  sheetRow: number;
  /** Inches. */
  length: number;
  height: number;
  qty: number;
}

/** One category (one Excel sheet), priced as a whole like the sheet does. */
export interface QuotationGroup {
  categoryId: string | null;
  categoryKey: string;
  categoryName: string;
  categoryNameGu: string | null;
  ruleKey: string;
  ruleVersion: number;
  /** Rates actually used (sheet cell -> value). */
  parameters: Record<string, number>;
  /** Every calculated cell of the sheet. */
  results: Record<string, ResultValue>;
  billingSqft: number;
  /** null when the sheet shows an error for the rate. */
  rate: number | null;
  amount: number;
  items: QuotationItem[];
}

export interface CustomerSnapshot {
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface BusinessSnapshot {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export type QuotationStatus = 'draft' | 'completed';
export type PdfLanguage = 'en' | 'gu';

export interface Quotation {
  /** null until first saved. */
  id: string | null;
  number: string | null;
  status: QuotationStatus;
  customerId: string | null;
  customer: CustomerSnapshot;
  business: BusinessSnapshot;
  terms: string;
  notes: string;
  pdfLanguage: PdfLanguage;
  groups: QuotationGroup[];
  /** Sum of the category amounts, exactly as calculated (no extra rounding). */
  total: number;
  createdAt: string | null;
  completedAt: string | null;
}
