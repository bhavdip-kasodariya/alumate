import { canCompleteItems } from '@/core/calculation';
import { calculateCategory, type CategoryConfig } from '@/core/configuration';
import type { CalcItem } from '@/store/calculatorStore';
import type { QuotationGroup, ResultValue } from './types';

export type BuildGroupsResult =
  | { ok: true; groups: QuotationGroup[]; total: number }
  | {
      ok: false;
      reason:
        | 'empty'
        | 'overflow'
        | 'notCalculated'
        | 'unknownDesign'
        | 'unavailable';
      categoryKey?: string;
    };

/**
 * Price the entered items, one group per category, using the user's current rates.
 *
 * Excel prices a whole sheet at once (flat charges are included once per sheet), so a group's
 * amount is the sheet's own quotation line. The total is the plain sum of the group amounts.
 * Nothing here rounds or adjusts a value.
 */
export function buildGroups(
  categories: CategoryConfig[],
  itemsByCategory: Record<string, CalcItem[]>,
): BuildGroupsResult {
  // Items that belong to a category no longer shown (hidden or deleted in Manage categories) must
  // not silently drop out of the total: refuse instead, so no window is left unbilled.
  const shown = new Set(categories.map(c => c.key));
  for (const [key, items] of Object.entries(itemsByCategory)) {
    if (items.length > 0 && !shown.has(key)) {
      return { ok: false, reason: 'unavailable', categoryKey: key };
    }
  }
  const groups: QuotationGroup[] = [];
  for (const category of categories) {
    const items = itemsByCategory[category.key] ?? [];
    if (items.length === 0) {
      continue;
    }
    if (!canCompleteItems(category.rule, items).ok) {
      return { ok: false, reason: 'overflow', categoryKey: category.key };
    }
    const calc = calculateCategory(category, items);
    if (typeof calc.amount !== 'number' || !Number.isFinite(calc.amount)) {
      return { ok: false, reason: 'notCalculated', categoryKey: category.key };
    }

    const quotationItems: QuotationGroup['items'] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const design = category.designs.find(d => d.key === item.designKey);
      const sheetRow = calc.rowOfItem[i];
      if (!design || sheetRow === null || sheetRow === undefined) {
        return {
          ok: false,
          reason: 'unknownDesign',
          categoryKey: category.key,
        };
      }
      quotationItems.push({
        designKey: design.key,
        designName: design.name,
        designNameGu: design.nameGu,
        illustration: design.illustration,
        blockIndex: item.blockIndex,
        sheetRow,
        length: item.length,
        height: item.height,
        qty: item.qty,
      });
    }

    groups.push({
      categoryId: category.id,
      categoryKey: category.key,
      categoryName: category.name,
      categoryNameGu: category.nameGu,
      ruleKey: category.rule.key,
      ruleVersion: category.ruleVersion,
      parameters: { ...category.rates },
      results: { ...calc.result.values } as Record<string, ResultValue>,
      billingSqft: typeof calc.billingSqft === 'number' ? calc.billingSqft : 0,
      rate: typeof calc.rate === 'number' ? calc.rate : null,
      amount: calc.amount,
      items: quotationItems,
    });
  }
  if (groups.length === 0) {
    return { ok: false, reason: 'empty' };
  }
  return { ok: true, groups, total: groups.reduce((s, g) => s + g.amount, 0) };
}
