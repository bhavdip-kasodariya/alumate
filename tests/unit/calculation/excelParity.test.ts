/**
 * Excel parity. For every fixture (inputs + parameter overrides) the engine must reproduce the value
 * LibreOffice computed for EVERY formula cell of a workbook copy.
 *  - Shipped rules are checked against the "approved" workbook (original + the approved corrections).
 *  - With the approved corrections undone, the rule must reproduce the ORIGINAL Excel exactly.
 */
import { calculate, compileRule, RuleDefinition } from '@/core/calculation';
import {
  FixtureFile,
  loadOriginalFixtures,
  loadRule,
  loadShippedFixtures,
  ruleSlugs,
  withOriginalFormulas,
} from '../../support/excelFixtures';

const slugs = ruleSlugs();

function matches(
  actual: number | string | undefined,
  expected: number | string,
  tolerance: number,
): boolean {
  if (typeof expected === 'string' || typeof actual === 'string') {
    return actual === expected;
  }
  if (actual === undefined) {
    return false;
  }
  return (
    Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected))
  );
}

function runFixtures(rule: RuleDefinition, file: FixtureFile) {
  const compiled = compileRule(rule);
  it('covers the same formula cells as the fixtures', () => {
    expect(Object.keys(rule.formulas).sort()).toEqual(
      Object.keys(file.fixtures[0].expected).sort(),
    );
  });
  it.each(file.fixtures.map(f => [f.description, f] as const))(
    '%s',
    (_description, fixture) => {
      const filled = Object.entries(fixture.inputs).filter(
        (entry): entry is [string, number] => entry[1] !== null,
      );
      const result = calculate(compiled, {
        inputs: Object.fromEntries(filled),
        parameters: fixture.parameterOverrides,
      });
      const mismatches = Object.entries(fixture.expected)
        .filter(
          ([cell, expected]) =>
            !matches(result.values[cell], expected, file.tolerance),
        )
        .map(
          ([cell, expected]) =>
            `${cell}: engine=${String(result.values[cell])} excel=${String(
              expected,
            )}`,
        );
      expect(mismatches.slice(0, 10)).toEqual([]);
    },
  );
}

describe('Excel parity', () => {
  it('has a rule for all 11 sheets', () => {
    expect(slugs).toHaveLength(11);
  });

  describe.each(slugs)('%s (shipped rule)', slug => {
    const rule = loadRule(slug);
    runFixtures(rule, loadShippedFixtures(slug, rule));
  });

  describe.each(slugs)('%s (original Excel behaviour)', slug => {
    runFixtures(
      withOriginalFormulas(loadRule(slug)),
      loadOriginalFixtures(slug),
    );
  });
});

describe('approved corrections', () => {
  const corrected = slugs.filter(
    s => (loadRule(s).corrections ?? []).length > 0,
  );

  it('exist only for SLIM 29 MM and 42 MM GULF (I-21)', () => {
    expect(corrected.sort()).toEqual([
      '42_mm_gulf_series',
      'slim_29_mm_v_vento',
    ]);
    for (const slug of corrected) {
      const rule = loadRule(slug);
      expect(rule.ruleVersion).toBe(2);
      expect(new Set(rule.corrections!.map(c => c.id))).toEqual(
        new Set(['I-21']),
      );
      expect(rule.corrections).toHaveLength(12);
      for (const c of rule.corrections!) {
        expect(c.original).toMatch(/^SUM\([A-Z]+26:[A-Z]+35\)$/);
        expect(c.updated).toBe(c.original.replace('35)', '36)'));
        expect(rule.formulas[c.cell]).toBe(c.updated);
      }
    }
  });

  it('change nothing except those cells (all other formulas equal the original)', () => {
    for (const slug of corrected) {
      const rule = loadRule(slug);
      const original = withOriginalFormulas(rule).formulas;
      const changed = Object.keys(rule.formulas).filter(
        c => rule.formulas[c] !== original[c],
      );
      expect(changed.sort()).toEqual(rule.corrections!.map(c => c.cell).sort());
    }
  });

  it.each(corrected)(
    '%s: the 11th 3 TRACK item is now billed (it was not in the original)',
    slug => {
      const rule = loadRule(slug);
      const { length, height, qty } = rule.inputColumns;
      const row = rule.blocks[1].lastRow; // 36
      const inputs = {
        [`${length}${row}`]: 48,
        [`${height}${row}`]: 60,
        [`${qty}${row}`]: 2,
      };
      const fixed = calculate(compileRule(rule), { inputs }).values;
      const original = calculate(compileRule(withOriginalFormulas(rule)), {
        inputs,
      }).values;
      expect(original[rule.quotation.sqft]).toBe(0);
      expect(fixed[rule.quotation.sqft]).toBeGreaterThan(0);
      expect(fixed[rule.quotation.amount]).toBeGreaterThan(0);
    },
  );
});
