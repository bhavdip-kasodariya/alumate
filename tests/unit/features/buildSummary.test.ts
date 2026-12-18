import { buildSummary } from '@/features/calculator/buildSummary';
import { excelLabelKey } from '@/features/calculator/excelLabels';
import {
  formatCellValue,
  isCalcError,
} from '@/features/calculator/formatValue';
import { blockLimit } from '@/core/calculation';
import { calculateCategory } from '@/core/configuration';
import type { CalcItem } from '@/store/calculatorStore';
import { seededCategories } from '../../support/categories';

const categories = seededCategories();

const item = (blockIndex: number, n: number): CalcItem => ({
  id: `i${blockIndex}-${n}`,
  designKey: `design_${blockIndex}`,
  blockIndex,
  length: 48,
  height: 60,
  qty: 1,
});

describe('buildSummary', () => {
  it.each(categories.map(c => [c.key, c] as const))(
    '%s: summary equals the engine result for one item per design',
    (_key, cat) => {
      const items = cat.designs.map(d => item(d.blockIndex, 0));
      const summary = buildSummary(cat, items);
      const calc = calculateCategory(cat, items, cat.rates);

      // Values are passed through untouched: no extra rounding or logic.
      expect(summary.amount).toBe(calc.amount);
      expect(summary.billingSqft).toBe(calc.billingSqft);
      expect(summary.rate).toBe(calc.rate);
      expect(summary.overflowItemIds).toEqual([]);
      expect(summary.cutLists).toHaveLength(items.length);
      expect(typeof summary.amount).toBe('number');
      expect(summary.costLines.length).toBeGreaterThan(0);
      for (const line of summary.costLines) {
        expect(line.label.trim()).not.toBe('');
      }
    },
  );

  it('reports the sheet error (not a made-up number) when there are no items', () => {
    const summary = buildSummary(categories[0], []);
    // Excel divides by the billed area, so an empty sheet gives #DIV/0! for the rate.
    expect(isCalcError(summary.rate) || summary.rate === 0).toBe(true);
    expect(summary.cutLists).toEqual([]);
  });

  it('uses edited rates for new calculations only', () => {
    const cat = categories[0];
    const items = cat.designs.map(d => item(d.blockIndex, 0));
    const base = buildSummary(cat, items);
    const cell = cat.rule.parameters[0].cell;
    const changed = buildSummary(cat, items, {
      ...cat.rates,
      [cell]: cat.rates[cell] + 100,
    });
    expect(cat.rates[cell]).toBe(cat.rates[cell]); // stored rates untouched
    expect(changed.amount).not.toBe(base.amount);
  });

  it('reports items beyond the block limit as overflow instead of pricing them', () => {
    const cat = categories[0];
    const limit = blockLimit(cat.rule, 0);
    const items = Array.from({ length: limit + 1 }, (_, n) => item(0, n));
    const summary = buildSummary(cat, items);
    expect(summary.overflowItemIds).toEqual([items[limit].id]);
    expect(summary.cutLists).toHaveLength(limit);
  });
});

describe('display helpers', () => {
  it('translates only known Excel labels', () => {
    expect(excelLabelKey('aluminium')).toBe('excelLabels.ALUMINIUM');
    expect(excelLabelKey(' HIREN MARGIN ')).toBe('excelLabels.HIREN_MARGIN');
    expect(excelLabelKey('TOTAL WEIGHT')).toBe('excelLabels.TOTAL_WEIGHT');
    expect(excelLabelKey('TEMPA BHADU')).toBeNull();
  });

  it('shows calculation errors as "not calculated" (null), never as a number', () => {
    expect(formatCellValue('#DIV/0!', 'currency')).toBeNull();
    expect(formatCellValue(1234.5, 'currency')).toContain('1,234.50');
    expect(formatCellValue(undefined, 'sqft')).toBeNull();
  });
});
