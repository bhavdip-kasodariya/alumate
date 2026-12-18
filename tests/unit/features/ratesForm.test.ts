import { collectRateChanges } from '@/features/materials/ratesForm';

describe('collectRateChanges', () => {
  const saved = { S31: 382, S32: 10 };

  it('returns only the rates that changed', () => {
    expect(collectRateChanges(saved, { S31: '382', S32: '12.5' })).toEqual({
      changes: [{ cell: 'S32', value: 12.5 }],
      invalid: [],
    });
  });

  it('reports blank, negative and non-numeric text as invalid', () => {
    const r = collectRateChanges(saved, { S31: '', S32: '-1', X1: 'abc' });
    expect(r.invalid.sort()).toEqual(['S31', 'S32', 'X1']);
    expect(r.changes).toEqual([]);
  });

  it('accepts zero', () => {
    expect(collectRateChanges(saved, { S32: '0' }).changes).toEqual([
      { cell: 'S32', value: 0 },
    ]);
  });
});
