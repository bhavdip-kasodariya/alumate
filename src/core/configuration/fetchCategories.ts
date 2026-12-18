import type { SupabaseClient } from '@supabase/supabase-js';
import { buildConfig } from './buildConfig';
import { loadCategoryCache, saveCategoryCache } from './categoryCache';
import type { LoadedConfig, RawCategoryRow } from './types';

const SELECT = `id, key, name, name_gu, display_order, is_active,
  window_designs (id, key, name, name_gu, block_index, illustration, display_order, is_active),
  calculation_rules (id, version, definition, is_active),
  material_rates (cell, label, value)`;

export interface FetchedConfig extends LoadedConfig {
  /** True when the network failed and the last saved copy was used. */
  fromCache: boolean;
}

/**
 * Load the signed-in user's categories (row level security limits rows to the user).
 * On a network/server error the cached copy is used; if there is none the error is thrown.
 */
export async function fetchCategoryConfig(
  client: SupabaseClient,
): Promise<FetchedConfig> {
  const { data, error } = await client
    .from('product_categories')
    .select(SELECT)
    .eq('is_active', true)
    .order('display_order');
  if (error || !data) {
    const cached = loadCategoryCache();
    if (cached) {
      return { ...buildConfig(cached), fromCache: true };
    }
    throw error ?? new Error('No category data returned');
  }
  const rows = data as unknown as RawCategoryRow[];
  saveCategoryCache(rows);
  return { ...buildConfig(rows), fromCache: false };
}
