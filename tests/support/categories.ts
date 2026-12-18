import { buildConfig, type RawCategoryRow } from '@/core/configuration';
import { loadRule, ruleSlugs } from './excelFixtures';

/** All 11 seeded categories as the app would load them for a freshly registered user. */
export function seededCategories() {
  const rules = ruleSlugs().map(loadRule);
  const rows: RawCategoryRow[] = rules.map((rule, i) => ({
    id: `cat-${rule.key}`,
    key: rule.key,
    name: rule.sheet,
    name_gu: null,
    display_order: i,
    is_active: true,
    window_designs: rule.blocks.map((b, idx) => ({
      id: `d-${rule.key}-${idx}`,
      key: `design_${idx}`,
      name: b.label,
      name_gu: null,
      block_index: idx,
      illustration: { kind: 'sliding' },
      display_order: idx,
      is_active: true,
    })),
    calculation_rules: [
      { id: `r-${rule.key}`, version: 1, definition: rule, is_active: true },
    ],
    material_rates: [],
  }));
  const { categories, invalid } = buildConfig(rows);
  if (invalid.length > 0) {
    throw new Error('Seeded rules failed validation');
  }
  return categories;
}
