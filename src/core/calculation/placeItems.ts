import { blockLimit } from './limits';
import { RuleDefinition } from './types';

export interface QuotationItemInput {
  /** Index into rule.blocks (e.g. 0 = "2 TRACK"). */
  blockIndex: number;
  length: number;
  height: number;
  qty: number;
}

export interface PlacedItems {
  /** Input cell address -> value, ready for calculate(). */
  inputs: Record<string, number>;
  /** Item index -> row it was written to. */
  rowOfItem: Array<number | null>;
  /** Indices of items that did not fit because their block is full (not calculated). */
  overflow: number[];
}

/**
 * Put items into the sheet rows of their block, in order, like typing them into Excel.
 * A block has a fixed number of rows; items beyond that are reported in `overflow` instead of
 * being silently priced differently. Callers must show a warning for them.
 */
export function placeItems(
  rule: RuleDefinition,
  items: QuotationItemInput[],
): PlacedItems {
  const { length, height, qty } = rule.inputColumns;
  const nextRow = rule.blocks.map(b => b.firstRow);
  const inputs: Record<string, number> = {};
  const rowOfItem: Array<number | null> = [];
  const overflow: number[] = [];

  items.forEach((item, index) => {
    const block = rule.blocks[item.blockIndex];
    if (!block) {
      throw new RangeError(`Item ${index}: unknown block ${item.blockIndex}`);
    }
    const row = nextRow[item.blockIndex];
    if (row >= block.firstRow + blockLimit(rule, item.blockIndex)) {
      overflow.push(index);
      rowOfItem.push(null);
      return;
    }
    inputs[`${length}${row}`] = item.length;
    inputs[`${height}${row}`] = item.height;
    inputs[`${qty}${row}`] = item.qty;
    nextRow[item.blockIndex] = row + 1;
    rowOfItem.push(row);
  });
  return { inputs, rowOfItem, overflow };
}
