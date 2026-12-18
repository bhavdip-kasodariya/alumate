import { compileRule, RuleValidationError } from '@/core/calculation';
import type { CategoryConfig, LoadedConfig, RawCategoryRow } from './types';

/**
 * Turn database rows into usable category configurations.
 * - inactive categories and designs are skipped;
 * - a category without exactly one active, valid rule is reported in `invalid` and not offered,
 *   so a bad configuration can never be used for a quotation;
 * - the user's saved rates are applied on top of the rule's Excel defaults.
 */
export function buildConfig(rows: RawCategoryRow[]): LoadedConfig {
  const categories: CategoryConfig[] = [];
  const invalid: LoadedConfig['invalid'] = [];

  const ordered = rows
    .filter(row => row.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  for (const row of ordered) {
    const active = row.calculation_rules.filter(r => r.is_active);
    if (active.length !== 1) {
      invalid.push({
        key: row.key,
        issues: [
          {
            message:
              active.length === 0
                ? 'No active calculation rule'
                : 'More than one active calculation rule',
          },
        ],
      });
      continue;
    }
    const [rule] = active;
    try {
      const compiled = compileRule(rule.definition);
      const rates: Record<string, number> = {};
      for (const p of rule.definition.parameters) {
        rates[p.cell] = p.default;
      }
      for (const saved of row.material_rates) {
        if (saved.cell in rates) {
          rates[saved.cell] = Number(saved.value);
        }
      }
      categories.push({
        id: row.id,
        key: row.key,
        name: row.name,
        nameGu: row.name_gu,
        displayOrder: row.display_order,
        designs: row.window_designs
          .filter(d => d.is_active)
          .sort((a, b) => a.display_order - b.display_order)
          .map(d => ({
            id: d.id,
            key: d.key,
            name: d.name,
            nameGu: d.name_gu,
            blockIndex: d.block_index,
            illustration: d.illustration,
          })),
        ruleId: rule.id,
        ruleVersion: rule.version,
        rule: rule.definition,
        compiled,
        rates,
      });
    } catch (e) {
      if (e instanceof RuleValidationError) {
        invalid.push({ key: row.key, issues: e.issues });
      } else {
        throw e;
      }
    }
  }
  return { categories, invalid };
}
