import { blockLimit, canCompleteItems } from '@/core/calculation';
import { useCalculatorStore } from '@/store/calculatorStore';
import { seededCategories } from '../../support/categories';

const categories = seededCategories();
const values = { length: 48, height: 60, qty: 1 };

beforeEach(() => useCalculatorStore.getState().reset());

describe('calculatorStore', () => {
  it('adds, removes and clears items per category', () => {
    const cat = categories[0];
    const { addItem, removeItem, clearCategory } =
      useCalculatorStore.getState();
    expect(addItem(cat, 'design_0', values).ok).toBe(true);
    expect(addItem(cat, 'design_0', values).ok).toBe(true);
    const items = useCalculatorStore.getState().itemsByCategory[cat.key];
    expect(items).toHaveLength(2);
    expect(items[0].id).not.toBe(items[1].id);

    removeItem(cat.key, items[0].id);
    expect(useCalculatorStore.getState().itemsByCategory[cat.key]).toHaveLength(
      1,
    );
    clearCategory(cat.key);
    expect(
      useCalculatorStore.getState().itemsByCategory[cat.key],
    ).toBeUndefined();
  });

  it('refuses an item once the design block is full, for every category', () => {
    for (const cat of categories) {
      useCalculatorStore.getState().reset();
      cat.designs.forEach(design => {
        const limit = blockLimit(cat.rule, design.blockIndex);
        for (let i = 0; i < limit; i++) {
          expect(
            useCalculatorStore.getState().addItem(cat, design.key, values).ok,
          ).toBe(true);
        }
        const over = useCalculatorStore
          .getState()
          .addItem(cat, design.key, values);
        expect(over.ok).toBe(false);
      });
    }
  });

  it('keeps categories separate and clears everything on reset', () => {
    const [a, b] = categories;
    useCalculatorStore.getState().addItem(a, 'design_0', values);
    expect(
      useCalculatorStore.getState().itemsByCategory[b.key],
    ).toBeUndefined();
    useCalculatorStore.getState().reset();
    expect(useCalculatorStore.getState().itemsByCategory).toEqual({});
  });

  it('throws for a design that does not exist', () => {
    expect(() =>
      useCalculatorStore.getState().addItem(categories[0], 'nope', values),
    ).toThrow(RangeError);
  });

  it('lets a valid set of items be completed', () => {
    const cat = categories[0];
    useCalculatorStore.getState().addItem(cat, 'design_0', values);
    const items = useCalculatorStore.getState().itemsByCategory[cat.key];
    expect(canCompleteItems(cat.rule, items).ok).toBe(true);
  });
});
