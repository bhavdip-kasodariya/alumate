/**
 * Calculation rule model. A rule is one Excel worksheet expressed as data: input cells,
 * editable parameter cells and formula cells (verbatim Excel formulas without the '=').
 */

/** Excel error values are represented as strings starting with '#'. */
export type CalcError = '#DIV/0!' | '#VALUE!' | '#NUM!' | '#REF!';
export type CellValue = number | CalcError;

export interface RuleBlock {
  label: string;
  firstRow: number;
  lastRow: number;
  /**
   * How many items the app lets the user add to this block. Data, not UI code: lower it, or raise it
   * (up to the row count) by publishing a new rule version. Defaults to the row count. It can never
   * exceed the rows, because an item without a row would not be priced.
   */
  maxItems?: number;
}

/** An approved change to the original Excel formula, kept so both versions stay documented. */
export interface RuleCorrection {
  id: string;
  description: string;
  cell: string;
  original: string;
  updated: string;
}

export interface RuleParameter {
  /** Cell address that holds this constant in the sheet, e.g. "S31". */
  cell: string;
  label: string;
  default: number;
}

export interface RuleOutput {
  cell: string;
  label: string;
}

/** The sheet's own "RATE = (amount / sq.ft)" line. */
export interface RuleQuotationCells {
  /** Final quotation amount (numerator of the RATE formula). */
  amount: string;
  /** Billing square feet used for the rate. */
  sqft: string;
  /** Rate per sq.ft as the sheet shows it. */
  rate: string;
}

/** A labelled cell shown on the summary screen (label text comes from the Excel sheet). */
export interface RuleSummaryCell {
  cell: string;
  label: string;
}

export interface RuleSummary {
  /** Cost lines that make up the final amount (aluminium, glass, labour, profit ...). */
  costLines: RuleSummaryCell[];
  /** Total aluminium weight, when the sheet has one. */
  weight: RuleSummaryCell | null;
}

export interface RuleDefinition {
  key: string;
  sheet: string;
  ruleVersion: number;
  sourceWorkbookSha256?: string;
  /** Columns that hold the item length, height and quantity in every block row. */
  inputColumns: { length: string; height: string; qty: string };
  blocks: RuleBlock[];
  quotation: RuleQuotationCells;
  /** Display metadata for the summary screen; never changes a calculation. */
  summary?: RuleSummary;
  /** Approved corrections applied to the Excel formulas (empty = reproduces Excel exactly). */
  corrections?: RuleCorrection[];
  parameters: RuleParameter[];
  /** Column letter -> header text for per-item formula columns (display only). */
  columns: Record<string, string>;
  /** Total and cost-summary cells (display only). */
  outputs: RuleOutput[];
  /** Cell address -> formula text (no leading '='). */
  formulas: Record<string, string>;
}

export interface CalculationRequest {
  /** Input cell address -> value (inches for length/height, count for quantity). */
  inputs: Record<string, number>;
  /** Parameter cell address -> value. Omitted parameters use the rule default. */
  parameters?: Record<string, number>;
}

export interface CalculationResult {
  /** Every formula cell and its value. Errors (e.g. "#DIV/0!") are kept as values. */
  values: Record<string, CellValue>;
  /** Parameter values actually used (defaults merged with overrides). */
  parameters: Record<string, number>;
}

export interface RuleIssue {
  cell?: string;
  message: string;
}

export class RuleValidationError extends Error {
  readonly issues: RuleIssue[];

  constructor(issues: RuleIssue[]) {
    super(
      `Invalid calculation rule: ${issues
        .slice(0, 3)
        .map(i => (i.cell ? `${i.cell}: ${i.message}` : i.message))
        .join('; ')}${
        issues.length > 3 ? ` (+${issues.length - 3} more)` : ''
      }`,
    );
    this.name = 'RuleValidationError';
    this.issues = issues;
  }
}

export class CalculationInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalculationInputError';
  }
}
