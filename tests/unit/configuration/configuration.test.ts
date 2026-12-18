import type { SupabaseClient } from '@supabase/supabase-js';
import type { RuleDefinition } from '@/core/calculation';
import {
  buildConfig,
  calculateCategory,
  clearCategoryCache,
  fetchCategoryConfig,
  type RawCategoryRow,
} from '@/core/configuration';
import {
  loadRule,
  loadShippedFixtures,
  ruleSlugs,
} from '../../support/excelFixtures';

const rules: RuleDefinition[] = ruleSlugs().map(loadRule);

/** Rows as the database would return them for a freshly registered user. */
function rowsFromSeed(): RawCategoryRow[] {
  return rules.map((rule, i) => ({
    id: `cat-${rule.key}`,
    key: rule.key,
    name: rule.sheet,
    name_gu: rule.sheet,
    display_order: rules.length - i, // deliberately not in order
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
}

describe('buildConfig', () => {
  it('loads all 11 categories in display order with their designs and default rates', () => {
    const { categories, invalid } = buildConfig(rowsFromSeed());
    expect(invalid).toEqual([]);
    expect(categories).toHaveLength(11);
    const orders = categories.map(c => c.displayOrder);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    const vadraj = categories.find(c => c.key === 'vadraj_fix')!;
    expect(vadraj.designs).toHaveLength(1);
    expect(vadraj.rates.S31).toBe(382);
  });

  it("applies the user's saved rates over the Excel defaults, ignoring unknown cells", () => {
    const rows = rowsFromSeed();
    const v = rows.find(r => r.key === 'vadraj_fix')!;
    v.material_rates = [
      { cell: 'S31', label: 'DP PIPE', value: '410.5000' }, // numeric arrives as string
      { cell: 'ZZ99', label: 'bogus', value: 1 },
    ];
    const cat = buildConfig(rows).categories.find(c => c.key === 'vadraj_fix')!;
    expect(cat.rates.S31).toBe(410.5);
    expect(cat.rates.ZZ99).toBeUndefined();
  });

  it('skips inactive categories and designs', () => {
    const rows = rowsFromSeed();
    rows[0].is_active = false;
    rows[1].window_designs[0].is_active = false;
    const { categories } = buildConfig(rows);
    expect(categories).toHaveLength(10);
    expect(categories.find(c => c.key === rows[1].key)!.designs).toHaveLength(
      rows[1].window_designs.length - 1,
    );
  });

  it('reports categories with a missing, duplicate or invalid rule instead of offering them', () => {
    const rows = rowsFromSeed();
    rows[0].calculation_rules = [];
    rows[1].calculation_rules.push({
      ...rows[1].calculation_rules[0],
      id: 'x',
    });
    const broken = JSON.parse(
      JSON.stringify(rows[2].calculation_rules[0].definition),
    );
    broken.formulas.ZZ1 = 'ZZ1+1'; // circular
    rows[2].calculation_rules[0].definition = broken;
    const { categories, invalid } = buildConfig(rows);
    expect(categories).toHaveLength(8);
    expect(invalid.map(i => i.key).sort()).toEqual(
      [rows[0].key, rows[1].key, rows[2].key].sort(),
    );
    expect(invalid.find(i => i.key === rows[2].key)!.issues[0].message).toMatch(
      /Circular/,
    );
  });
});

describe('calculateCategory', () => {
  const { categories } = buildConfig(rowsFromSeed());

  it('reproduces the sheet quotation line for every category through the app path', () => {
    for (const cat of categories) {
      const file = loadShippedFixtures(cat.key, cat.rule);
      const fixture = file.fixtures[2]; // typical_mixed
      const { length, height, qty } = cat.rule.inputColumns;
      const items = cat.rule.blocks.flatMap((block, blockIndex) => {
        const out = [];
        for (let r = block.firstRow; r <= block.lastRow; r++) {
          const q = fixture.inputs[`${qty}${r}`];
          if (q) {
            out.push({
              blockIndex,
              length: fixture.inputs[`${length}${r}`] ?? 0,
              height: fixture.inputs[`${height}${r}`] ?? 0,
              qty: q,
            });
          }
        }
        return out;
      });
      const rates = { ...cat.rates, ...fixture.parameterOverrides };
      const calc = calculateCategory(cat, items, rates);
      expect(calc.overflow).toEqual([]);
      const { amount, sqft, rate } = cat.rule.quotation;
      expect([calc.amount, calc.billingSqft, calc.rate]).toEqual(
        [
          fixture.expected[amount] ?? 0,
          fixture.expected[sqft] ?? 0,
          fixture.expected[rate],
        ].map(v => (typeof v === 'number' ? expect.closeTo(v, 6) : v)),
      );
    }
  });

  it('keeps a saved quotation unchanged when rates are edited later', () => {
    const cat = categories.find(c => c.key === 'vadraj_fix')!;
    const items = [{ blockIndex: 0, length: 48, height: 60, qty: 2 }];
    const savedRates = { ...cat.rates };
    const saved = calculateCategory(cat, items, savedRates);
    const edited = { ...cat, rates: { ...cat.rates, S31: 999 } };
    expect(calculateCategory(edited, items).amount).not.toBe(saved.amount);
    expect(calculateCategory(edited, items, savedRates).amount).toBe(
      saved.amount,
    );
  });

  it('shows #DIV/0! like Excel when nothing is entered, and reports overflow', () => {
    const cat = categories.find(c => c.key === 'vadraj_fix')!;
    expect(calculateCategory(cat, []).rate).toBe('#DIV/0!');
    const tooMany = Array.from({ length: 21 }, () => ({
      blockIndex: 0,
      length: 40,
      height: 40,
      qty: 1,
    }));
    expect(calculateCategory(cat, tooMany).overflow).toEqual([20]);
  });
});

describe('fetchCategoryConfig', () => {
  const fakeClient = (result: { data: unknown; error: unknown }) =>
    ({
      from: () => ({
        select: () => ({
          eq: () => ({ order: () => Promise.resolve(result) }),
        }),
      }),
    } as unknown as SupabaseClient);

  beforeEach(() => clearCategoryCache());

  it('returns fresh data and falls back to the cached copy on a network error', async () => {
    const fresh = await fetchCategoryConfig(
      fakeClient({ data: rowsFromSeed(), error: null }),
    );
    expect(fresh.fromCache).toBe(false);
    expect(fresh.categories).toHaveLength(11);
    const offline = await fetchCategoryConfig(
      fakeClient({ data: null, error: new Error('network') }),
    );
    expect(offline.fromCache).toBe(true);
    expect(offline.categories).toHaveLength(11);
  });

  it('throws when the network fails and nothing is cached', async () => {
    await expect(
      fetchCategoryConfig(
        fakeClient({ data: null, error: new Error('network') }),
      ),
    ).rejects.toThrow('network');
  });

  it('forgets the cache when cleared', async () => {
    await fetchCategoryConfig(
      fakeClient({ data: rowsFromSeed(), error: null }),
    );
    clearCategoryCache();
    await expect(
      fetchCategoryConfig(fakeClient({ data: null, error: new Error('x') })),
    ).rejects.toThrow();
  });
});
