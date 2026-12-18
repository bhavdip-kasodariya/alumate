import { create } from 'zustand';
import {
  clearCategoryCache,
  fetchCategoryConfig,
  type CategoryConfig,
  type InvalidCategory,
} from '@/core/configuration';
import { getSupabase, isSupabaseConfigured } from '@/services/supabase/client';

type ConfigStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ConfigState {
  status: ConfigStatus;
  categories: CategoryConfig[];
  invalid: InvalidCategory[];
  /** True when the last load used the cached copy because the network failed. */
  fromCache: boolean;
  /** Load (or reload) the signed-in user's categories, designs, rules and rates. */
  load: () => Promise<void>;
  /** Save one rate. Returns false (and keeps the old value) if saving failed. */
  saveRate: (
    categoryId: string,
    cell: string,
    value: number,
  ) => Promise<boolean>;
  /** Forget everything (on sign out). */
  reset: () => void;
}

export const useConfigStore = create<ConfigState>()((set, get) => ({
  status: 'idle',
  categories: [],
  invalid: [],
  fromCache: false,
  load: async () => {
    if (!isSupabaseConfigured) {
      set({ status: 'error' });
      return;
    }
    set({ status: 'loading' });
    try {
      const cfg = await fetchCategoryConfig(getSupabase());
      set({
        status: 'ready',
        categories: cfg.categories,
        invalid: cfg.invalid,
        fromCache: cfg.fromCache,
      });
    } catch (error) {
      if (__DEV__) {
        // Development aid only: the screen shows a friendly retry state, never the raw error.
        console.warn(
          '[config] load failed:',
          (error as Error)?.message ?? error,
        );
      }
      set({ status: 'error' });
    }
  },
  saveRate: async (categoryId, cell, value) => {
    const category = get().categories.find(c => c.id === categoryId);
    if (!category || !Number.isFinite(value) || !(cell in category.rates)) {
      return false;
    }
    try {
      // The row exists for every seeded parameter (created at registration); RLS limits it to the user.
      const { data, error } = await getSupabase()
        .from('material_rates')
        .update({ value })
        .eq('category_id', categoryId)
        .eq('cell', cell)
        .select('id');
      if (error || !data || data.length !== 1) {
        return false;
      }
    } catch {
      return false;
    }
    clearCategoryCache(); // cached copy still holds the old rate
    set(state => ({
      categories: state.categories.map(c =>
        c.id === categoryId
          ? { ...c, rates: { ...c.rates, [cell]: value } }
          : c,
      ),
    }));
    return true;
  },
  reset: () => {
    clearCategoryCache();
    set({ status: 'idle', categories: [], invalid: [], fromCache: false });
  },
}));
