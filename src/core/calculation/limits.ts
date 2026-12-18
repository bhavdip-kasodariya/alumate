import type { QuotationItemInput } from './placeItems';
import type { RuleDefinition } from './types';

/** Maximum items for a block: the rule's `maxItems`, or all of the block's rows. */
export function blockLimit(rule: RuleDefinition, blockIndex: number): number {
  const block = rule.blocks[blockIndex];
  if (!block) {
    throw new RangeError(`Unknown block ${blockIndex}`);
  }
  return block.maxItems ?? block.lastRow - block.firstRow + 1;
}

function countInBlock(items: QuotationItemInput[], blockIndex: number): number {
  return items.filter(i => i.blockIndex === blockIndex).length;
}

export type AddItemCheck =
  | { ok: true }
  | { ok: false; blockLabel: string; limit: number };

/**
 * Can another item be added to this block? When not, show `validation.blockLimitReached`
 * with `limit` and `block` (the block label).
 */
export function canAddItem(
  rule: RuleDefinition,
  items: QuotationItemInput[],
  blockIndex: number,
): AddItemCheck {
  const limit = blockLimit(rule, blockIndex);
  if (countInBlock(items, blockIndex) < limit) {
    return { ok: true };
  }
  return { ok: false, blockLabel: rule.blocks[blockIndex].label, limit };
}

export interface OverLimitBlock {
  blockIndex: number;
  blockLabel: string;
  count: number;
  limit: number;
}

/** Blocks holding more items than allowed (can happen if a limit is lowered after saving a draft). */
export function findOverLimitBlocks(
  rule: RuleDefinition,
  items: QuotationItemInput[],
): OverLimitBlock[] {
  const out: OverLimitBlock[] = [];
  rule.blocks.forEach((block, blockIndex) => {
    const count = countInBlock(items, blockIndex);
    const limit = blockLimit(rule, blockIndex);
    if (count > limit) {
      out.push({ blockIndex, blockLabel: block.label, count, limit });
    }
  });
  return out;
}

/** A quotation may be completed only when no block is over its limit (nothing unpriced). */
export function canCompleteItems(
  rule: RuleDefinition,
  items: QuotationItemInput[],
): { ok: true } | { ok: false; overLimit: OverLimitBlock[] } {
  const overLimit = findOverLimitBlocks(rule, items);
  return overLimit.length === 0 ? { ok: true } : { ok: false, overLimit };
}
