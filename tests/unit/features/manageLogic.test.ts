import {
  moveItem,
  NAME_MAX,
  validateName,
  withDisplayOrder,
} from '@/features/categories/manage/manageLogic';

describe('validateName', () => {
  it('requires a non-blank name', () => {
    expect(validateName('')).toBe('required');
    expect(validateName('   ')).toBe('required');
  });
  it('accepts a normal name and the maximum length, rejects longer', () => {
    expect(validateName('Domal')).toBeNull();
    expect(validateName('a'.repeat(NAME_MAX))).toBeNull();
    expect(validateName('a'.repeat(NAME_MAX + 1))).toBe('tooLong');
  });
  it('ignores surrounding spaces when measuring', () => {
    expect(validateName(`  ${'a'.repeat(NAME_MAX)}  `)).toBeNull();
  });
});

describe('moveItem', () => {
  const list = ['a', 'b', 'c'];
  it('moves an item up and down', () => {
    expect(moveItem(list, 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(list, 1, 1)).toEqual(['a', 'c', 'b']);
  });
  it('leaves the list unchanged at the ends or for a bad index', () => {
    expect(moveItem(list, 0, -1)).toEqual(list);
    expect(moveItem(list, 2, 1)).toEqual(list);
    expect(moveItem(list, 9, -1)).toEqual(list);
  });
  it('never changes the original array', () => {
    moveItem(list, 0, 1);
    expect(list).toEqual(['a', 'b', 'c']);
  });
});

describe('withDisplayOrder', () => {
  it('numbers the items 1..n in their current order', () => {
    const result = withDisplayOrder([
      { id: 'x', displayOrder: 7 },
      { id: 'y', displayOrder: 3 },
    ]);
    expect(result).toEqual([
      { id: 'x', displayOrder: 1 },
      { id: 'y', displayOrder: 2 },
    ]);
  });
});
