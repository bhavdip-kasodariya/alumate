import {
  blockLimit,
  calculate,
  canAddItem,
  canCompleteItems,
  compileRule,
  parseFormula,
  placeItems,
  RuleDefinition,
  RuleValidationError,
} from '@/core/calculation';
import { CalculationInputError } from '@/core/calculation/types';
import { loadRule, ruleSlugs } from '../../support/excelFixtures';

function rule(
  formulas: Record<string, string>,
  extra: Partial<RuleDefinition> = {},
): RuleDefinition {
  return {
    key: 't',
    sheet: 'T',
    ruleVersion: 1,
    inputColumns: { length: 'A', height: 'B', qty: 'C' },
    blocks: [{ label: 'b', firstRow: 1, lastRow: 2 }],
    quotation: { amount: 'Z1', sqft: 'Z2', rate: 'Z3' },
    parameters: [{ cell: 'P1', label: 'rate', default: 10 }],
    columns: {},
    outputs: [],
    formulas,
    ...extra,
  };
}

const run = (
  formulas: Record<string, string>,
  inputs: Record<string, number> = {},
) => calculate(compileRule(rule(formulas)), { inputs }).values;

describe('formula evaluation', () => {
  it('follows arithmetic precedence and unary minus', () => {
    expect(run({ Z1: '2+3*4-(1+1)/2' }).Z1).toBe(13);
    expect(run({ Z1: '-2*3' }).Z1).toBe(-6);
    expect(run({ Z1: '5--2' }).Z1).toBe(7);
  });

  it('reads inputs, parameters and blank cells (0)', () => {
    expect(run({ Z1: 'A1*P1+Q9' }, { A1: 4 }).Z1).toBe(40);
  });

  it('IF only evaluates the branch taken (errors in the other branch are ignored)', () => {
    expect(run({ Z1: 'IF(A1<=3, 1/0, 7)' }, { A1: 5 }).Z1).toBe(7);
    expect(run({ Z1: 'IF(A1<=3, 1/0, 7)' }, { A1: 2 }).Z1).toBe('#DIV/0!');
  });

  it('CEILING follows Excel for positive and negative numbers', () => {
    expect(run({ Z1: 'CEILING(4.1,3)' }).Z1).toBe(6);
    expect(run({ Z1: 'CEILING(6,3)' }).Z1).toBe(6);
    expect(run({ Z1: 'CEILING(-4.375,3)' }).Z1).toBe(-3);
    expect(run({ Z1: 'CEILING(5,0)' }).Z1).toBe(0);
    expect(run({ Z1: 'CEILING(5,-3)' }).Z1).toBe('#NUM!');
  });

  it('SUM adds ranges and values and propagates errors', () => {
    expect(run({ Z1: 'SUM(A1:B2)+SUM(1,2)' }, { A1: 1, B2: 2 }).Z1).toBe(6);
    expect(run({ Y1: '1/0', Z1: 'SUM(Y1,5)' }).Z1).toBe('#DIV/0!');
  });

  it('propagates #DIV/0! through dependent cells', () => {
    const v = run({ Y1: 'A1/B1', Z1: 'Y1+1' });
    expect(v.Y1).toBe('#DIV/0!');
    expect(v.Z1).toBe('#DIV/0!');
  });

  it('evaluates formulas in dependency order regardless of definition order', () => {
    expect(run({ Z1: 'Y1*2', Y1: 'A1+1' }, { A1: 4 }).Z1).toBe(10);
  });

  it('treats comparisons as TRUE=1 / FALSE=0', () => {
    expect(run({ Z1: 'IF(A1>=2, 1, 0)+(A1=2)' }, { A1: 2 }).Z1).toBe(2);
  });
});

describe('rule validation', () => {
  const issuesOf = (r: RuleDefinition) => {
    try {
      compileRule(r);
    } catch (e) {
      return (e as RuleValidationError).issues;
    }
    return [];
  };

  it('rejects unsupported functions, including anything JavaScript-like', () => {
    expect(issuesOf(rule({ Z1: 'MAX(1,2)' }))[0].message).toMatch(
      /Unsupported/,
    );
    expect(issuesOf(rule({ Z1: 'alert(1)' }))[0].message).toMatch(
      /Unsupported/,
    );
    expect(issuesOf(rule({ Z1: 'A1.constructor' })).length).toBeGreaterThan(0);
    expect(issuesOf(rule({ Z1: '"text"' })).length).toBeGreaterThan(0);
  });

  it('rejects wrong argument counts and syntax errors', () => {
    expect(issuesOf(rule({ Z1: 'IF(1,2)' }))[0].message).toMatch(/argument/);
    expect(issuesOf(rule({ Z1: '1+' })).length).toBeGreaterThan(0);
    expect(issuesOf(rule({ Z1: '(1+2' })).length).toBeGreaterThan(0);
    expect(issuesOf(rule({ Z1: '1 2' })).length).toBeGreaterThan(0);
  });

  it('detects circular references (direct and indirect)', () => {
    expect(issuesOf(rule({ Z1: 'Z1+1' }))[0].message).toMatch(/Circular/);
    expect(issuesOf(rule({ Y1: 'Z1', Z1: 'X1', X1: 'Y1' }))[0].message).toMatch(
      /Circular/,
    );
  });

  it('rejects formulas that overwrite inputs or parameters', () => {
    expect(issuesOf(rule({ A1: '1' }))[0].message).toMatch(/input/);
    expect(issuesOf(rule({ P1: '1' }))[0].message).toMatch(/Parameter/);
  });

  it('reports every problem, not just the first', () => {
    expect(issuesOf(rule({ Z1: '1+', Y1: 'foo(' })).length).toBe(2);
  });

  it('parseFormula accepts whitespace', () => {
    expect(() => parseFormula(' IF( A1 <= 3 , 0 , 1 ) ')).not.toThrow();
  });
});

describe('input handling', () => {
  const compiled = compileRule(rule({ Z1: 'A1*P1' }));

  it('rejects unknown cells and non-finite numbers', () => {
    expect(() => calculate(compiled, { inputs: { Z1: 1 } })).toThrow(
      CalculationInputError,
    );
    expect(() => calculate(compiled, { inputs: { A1: NaN } })).toThrow(
      CalculationInputError,
    );
    expect(() =>
      calculate(compiled, { inputs: {}, parameters: { A1: 1 } }),
    ).toThrow(CalculationInputError);
  });

  it('applies parameter overrides and reports the parameters used', () => {
    const r = calculate(compiled, { inputs: { A1: 2 }, parameters: { P1: 3 } });
    expect(r.values.Z1).toBe(6);
    expect(r.parameters).toEqual({ P1: 3 });
  });

  it('is deterministic and does not mutate the rule', () => {
    const a = calculate(compiled, { inputs: { A1: 2 } });
    const b = calculate(compiled, { inputs: { A1: 2 } });
    expect(a).toEqual(b);
    expect(compiled.definition.parameters[0].default).toBe(10);
  });
});

describe('placeItems', () => {
  const r = rule(
    {},
    {
      blocks: [
        { label: 'one', firstRow: 5, lastRow: 6 },
        { label: 'two', firstRow: 10, lastRow: 10 },
      ],
    },
  );

  it('fills block rows in order and reports overflow', () => {
    const placed = placeItems(r, [
      { blockIndex: 0, length: 10, height: 20, qty: 1 },
      { blockIndex: 1, length: 11, height: 21, qty: 2 },
      { blockIndex: 0, length: 12, height: 22, qty: 3 },
      { blockIndex: 0, length: 13, height: 23, qty: 4 },
      { blockIndex: 1, length: 14, height: 24, qty: 5 },
    ]);
    expect(placed.rowOfItem).toEqual([5, 10, 6, null, null]);
    expect(placed.overflow).toEqual([3, 4]);
    expect(placed.inputs).toMatchObject({
      A5: 10,
      B5: 20,
      C5: 1,
      A6: 12,
      C10: 2,
    });
  });

  it('rejects an unknown block', () => {
    expect(() =>
      placeItems(r, [{ blockIndex: 9, length: 1, height: 1, qty: 1 }]),
    ).toThrow(RangeError);
  });
});

describe('block item limits', () => {
  const limited = rule(
    {},
    {
      blocks: [
        { label: 'one', firstRow: 5, lastRow: 9, maxItems: 2 },
        { label: 'two', firstRow: 20, lastRow: 22 },
      ],
    },
  );
  const item = (blockIndex: number) => ({
    blockIndex,
    length: 10,
    height: 10,
    qty: 1,
  });

  it('uses maxItems when set, otherwise the number of rows', () => {
    expect(blockLimit(limited, 0)).toBe(2);
    expect(blockLimit(limited, 1)).toBe(3);
  });

  it('blocks adding beyond the limit and says which block and limit', () => {
    expect(canAddItem(limited, [item(0)], 0)).toEqual({ ok: true });
    expect(canAddItem(limited, [item(0), item(0)], 0)).toEqual({
      ok: false,
      blockLabel: 'one',
      limit: 2,
    });
    expect(canAddItem(limited, [item(0), item(0)], 1)).toEqual({ ok: true });
  });

  it('prices at most `limit` items per block and reports the rest as overflow', () => {
    const placed = placeItems(limited, [item(0), item(0), item(0)]);
    expect(placed.overflow).toEqual([2]);
    expect(placed.rowOfItem).toEqual([5, 6, null]);
  });

  it('refuses to complete a quotation with items over the limit', () => {
    expect(canCompleteItems(limited, [item(0), item(0)])).toEqual({ ok: true });
    expect(
      canCompleteItems(limited, [item(0), item(0), item(0), item(1)]),
    ).toEqual({
      ok: false,
      overLimit: [{ blockIndex: 0, blockLabel: 'one', count: 3, limit: 2 }],
    });
  });

  it('rejects a limit larger than the block rows (such items would not be priced)', () => {
    const bad = rule(
      {},
      { blocks: [{ label: 'x', firstRow: 1, lastRow: 3, maxItems: 4 }] },
    );
    expect(() => compileRule(bad)).toThrow(/maxItems/);
    const zero = rule(
      {},
      { blocks: [{ label: 'x', firstRow: 1, lastRow: 3, maxItems: 0 }] },
    );
    expect(() => compileRule(zero)).toThrow(/maxItems/);
  });

  it('seeded rules list a limit for every block equal to its rows', () => {
    // Guards against a limit being forgotten or hardcoded elsewhere.
    for (const slug of ruleSlugs()) {
      for (const b of loadRule(slug).blocks) {
        expect(b.maxItems).toBe(b.lastRow - b.firstRow + 1);
      }
    }
  });
});

describe('seeded rule summaries', () => {
  it('point at real formula cells and every sheet has cost lines', () => {
    for (const slug of ruleSlugs()) {
      const r = loadRule(slug);
      expect(r.summary?.costLines.length).toBeGreaterThan(0);
      for (const line of r.summary?.costLines ?? []) {
        expect(r.formulas[line.cell]).toBeDefined();
      }
      if (r.summary?.weight) {
        expect(r.formulas[r.summary.weight.cell]).toBeDefined();
      }
    }
  });
});
