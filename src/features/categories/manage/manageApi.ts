import type { SupabaseClient } from '@supabase/supabase-js';
import { clearCategoryCache } from '@/core/configuration';
import { useConfigStore } from '@/store/configStore';

export interface ManagedDesign {
  id: string;
  key: string;
  name: string;
  nameGu: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface ManagedCategory {
  id: string;
  key: string;
  name: string;
  nameGu: string | null;
  displayOrder: number;
  isActive: boolean;
  designs: ManagedDesign[];
}

interface Row {
  id: string;
  key: string;
  name: string;
  name_gu: string | null;
  display_order: number;
  is_active: boolean;
  window_designs: Array<{
    id: string;
    key: string;
    name: string;
    name_gu: string | null;
    display_order: number;
    is_active: boolean;
  }>;
}

const SELECT = `id, key, name, name_gu, display_order, is_active,
  window_designs (id, key, name, name_gu, display_order, is_active)`;

const byOrder = <T extends { displayOrder: number }>(a: T, b: T) =>
  a.displayOrder - b.displayOrder;

/** Every category of the user, active or not, with its designs, in display order. */
export async function fetchManagedCategories(
  client: SupabaseClient,
): Promise<ManagedCategory[]> {
  const { data, error } = await client
    .from('product_categories')
    .select(SELECT)
    .order('display_order');
  if (error) {
    throw error;
  }
  return ((data ?? []) as unknown as Row[])
    .map(r => ({
      id: r.id,
      key: r.key,
      name: r.name,
      nameGu: r.name_gu,
      displayOrder: r.display_order,
      isActive: r.is_active,
      designs: r.window_designs
        .map(d => ({
          id: d.id,
          key: d.key,
          name: d.name,
          nameGu: d.name_gu,
          displayOrder: d.display_order,
          isActive: d.is_active,
        }))
        .sort(byOrder),
    }))
    .sort(byOrder);
}

const blankToNull = (value: string | null) =>
  value && value.trim() ? value.trim() : null;

/** Save a category's names, active flag and order, and the same for each of its designs. */
export async function saveCategory(
  client: SupabaseClient,
  category: ManagedCategory,
): Promise<void> {
  const { error } = await client
    .from('product_categories')
    .update({
      name: category.name.trim(),
      name_gu: blankToNull(category.nameGu),
      is_active: category.isActive,
    })
    .eq('id', category.id);
  if (error) {
    throw error;
  }
  for (const design of category.designs) {
    const result = await client
      .from('window_designs')
      .update({
        name: design.name.trim(),
        name_gu: blankToNull(design.nameGu),
        display_order: design.displayOrder,
        is_active: design.isActive,
      })
      .eq('id', design.id);
    if (result.error) {
      throw result.error;
    }
  }
}

/** Store the new order of the categories (ids in the order they should appear). */
export async function saveCategoryOrder(
  client: SupabaseClient,
  orderedIds: readonly string[],
): Promise<void> {
  for (const [index, id] of orderedIds.entries()) {
    const { error } = await client
      .from('product_categories')
      .update({ display_order: index + 1 })
      .eq('id', id);
    if (error) {
      throw error;
    }
  }
}

/** Copy a category with its rule, rates and designs (one database transaction). Returns the new id. */
export async function duplicateCategory(
  client: SupabaseClient,
  sourceId: string,
  name: string,
  nameGu: string,
): Promise<string> {
  const { data, error } = await client.rpc('duplicate_category', {
    p_source: sourceId,
    p_name: name.trim(),
    p_name_gu: blankToNull(nameGu),
  });
  if (error) {
    throw error;
  }
  return data as string;
}

/** Delete a category. Saved quotations keep their own snapshot, so history is not affected. */
export async function deleteCategory(
  client: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await client
    .from('product_categories')
    .delete()
    .eq('id', id);
  if (error) {
    throw error;
  }
}

/** Make the rest of the app pick up the change: drop the cached copy and reload the categories. */
export function refreshConfig(): Promise<void> {
  clearCategoryCache();
  return useConfigStore.getState().load();
}
