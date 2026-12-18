import { create } from 'zustand';
import { canAddItem, type AddItemCheck } from '@/core/calculation';
import type { CategoryConfig } from '@/core/configuration';

/** One window/door entered by the user in the current calculation. */
export interface CalcItem {
  id: string;
  designKey: string;
  blockIndex: number;
  length: number;
  height: number;
  qty: number;
}

interface CalculatorState {
  /** Items per category key, kept in memory for the current quick calculation. */
  itemsByCategory: Record<string, CalcItem[]>;
  /** Add an item unless the design's block is full. Returns the limit check result. */
  addItem: (
    category: CategoryConfig,
    designKey: string,
    values: { length: number; height: number; qty: number },
  ) => AddItemCheck;
  removeItem: (categoryKey: string, itemId: string) => void;
  /** Change the size or quantity of an item already added (its design and block stay the same). */
  updateItem: (
    categoryKey: string,
    itemId: string,
    values: { length: number; height: number; qty: number },
  ) => void;
  clearCategory: (categoryKey: string) => void;
  /** Replace everything (used when a saved quotation is opened for editing or copied). */
  replaceAll: (itemsByCategory: Record<string, CalcItem[]>) => void;
  reset: () => void;
}

let counter = 0;
const nextId = () => `item-${Date.now().toString(36)}-${(counter += 1)}`;

export const useCalculatorStore = create<CalculatorState>()((set, get) => ({
  itemsByCategory: {},
  addItem: (category, designKey, values) => {
    const design = category.designs.find(d => d.key === designKey);
    if (!design) {
      throw new RangeError(`Unknown design ${designKey}`);
    }
    const existing = get().itemsByCategory[category.key] ?? [];
    const check = canAddItem(category.rule, existing, design.blockIndex);
    if (!check.ok) {
      return check;
    }
    const item: CalcItem = {
      id: nextId(),
      designKey,
      blockIndex: design.blockIndex,
      ...values,
    };
    set(state => ({
      itemsByCategory: {
        ...state.itemsByCategory,
        [category.key]: [...existing, item],
      },
    }));
    return { ok: true };
  },
  removeItem: (categoryKey, itemId) =>
    set(state => ({
      itemsByCategory: {
        ...state.itemsByCategory,
        [categoryKey]: (state.itemsByCategory[categoryKey] ?? []).filter(
          i => i.id !== itemId,
        ),
      },
    })),
  updateItem: (categoryKey, itemId, values) =>
    set(state => ({
      itemsByCategory: {
        ...state.itemsByCategory,
        [categoryKey]: (state.itemsByCategory[categoryKey] ?? []).map(i =>
          i.id === itemId ? { ...i, ...values } : i,
        ),
      },
    })),
  clearCategory: categoryKey =>
    set(state => {
      const rest = { ...state.itemsByCategory };
      delete rest[categoryKey];
      return { itemsByCategory: rest };
    }),
  replaceAll: itemsByCategory => set({ itemsByCategory }),
  reset: () => set({ itemsByCategory: {} }),
}));

/** Stable empty list so selectors do not return a new array every render. */
export const NO_ITEMS: CalcItem[] = [];
