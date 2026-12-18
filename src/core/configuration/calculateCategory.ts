import {
  calculate,
  placeItems,
  type CalculationResult,
  type CellValue,
  type QuotationItemInput,
} from '@/core/calculation';
import type { CategoryConfig } from './types';

export interface CategoryCalculation {
  result: CalculationResult;
  /** Indices of items that did not fit in their block (not calculated; show a warning). */
  overflow: number[];
  rowOfItem: Array<number | null>;
  /** The sheet's own quotation line. Values can be '#DIV/0!' when nothing is entered. */
  amount: CellValue;
  billingSqft: CellValue;
  rate: CellValue;
}

/**
 * Calculate one category (one Excel sheet) for a list of items using the user's current rates,
 * unless `rates` is given (used by quotations to apply their saved rates).
 */
export function calculateCategory(
  category: CategoryConfig,
  items: QuotationItemInput[],
  rates: Record<string, number> = category.rates,
): CategoryCalculation {
  const placed = placeItems(category.rule, items);
  const result = calculate(category.compiled, {
    inputs: placed.inputs,
    parameters: rates,
  });
  const { amount, sqft, rate } = category.rule.quotation;
  return {
    result,
    overflow: placed.overflow,
    rowOfItem: placed.rowOfItem,
    amount: result.values[amount],
    billingSqft: result.values[sqft],
    rate: result.values[rate],
  };
}
