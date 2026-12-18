import type { CellValue } from '@/core/calculation';
import { calculateCategory, type CategoryConfig } from '@/core/configuration';
import type { CalcItem } from '@/store/calculatorStore';

export interface SummaryLine {
  cell: string;
  /** Label exactly as written in the Excel sheet. */
  label: string;
  value: CellValue;
}

export interface CutEntry {
  /** Column heading from the Excel sheet. */
  header: string;
  value: CellValue;
}

export interface ItemCutList {
  itemId: string;
  /** Row of the sheet the item was calculated in. */
  row: number;
  entries: CutEntry[];
}

export interface CalculationSummary {
  /** The sheet's own final quotation line. Errors (e.g. "#DIV/0!" with no items) stay as values. */
  amount: CellValue;
  billingSqft: CellValue;
  rate: CellValue;
  weight: SummaryLine | null;
  costLines: SummaryLine[];
  cutLists: ItemCutList[];
  /** Ids of items that were not calculated because their block is full. */
  overflowItemIds: string[];
}

/**
 * Run one category for the entered items and shape the result for the summary screen.
 * Pure: values come straight from the engine (no extra rounding, no extra logic).
 */
export function buildSummary(
  category: CategoryConfig,
  items: CalcItem[],
  rates: Record<string, number> = category.rates,
): CalculationSummary {
  const calc = calculateCategory(category, items, rates);
  const { values } = calc.result;
  const line = (c: { cell: string; label: string }): SummaryLine => ({
    cell: c.cell,
    label: c.label,
    value: values[c.cell],
  });
  const summary = category.rule.summary;

  const cutLists: ItemCutList[] = [];
  items.forEach((item, index) => {
    const row = calc.rowOfItem[index];
    if (row === null || row === undefined) {
      return;
    }
    const entries: CutEntry[] = [];
    for (const [col, header] of Object.entries(category.rule.columns)) {
      const value = values[`${col}${row}`];
      if (header.trim() && value !== undefined) {
        entries.push({ header: header.trim(), value });
      }
    }
    cutLists.push({ itemId: item.id, row, entries });
  });

  return {
    amount: calc.amount,
    billingSqft: calc.billingSqft,
    rate: calc.rate,
    weight: summary?.weight ? line(summary.weight) : null,
    costLines: (summary?.costLines ?? []).map(line),
    cutLists,
    overflowItemIds: calc.overflow.map(i => items[i].id),
  };
}
