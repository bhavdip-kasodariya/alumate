import { appStorage } from '@/services/storage/appStorage';
import type { RawCategoryRow } from './types';

const KEY = 'config.categories.v1';

/**
 * Cache of the last successfully fetched category rows (raw), so the app still works when the
 * network is down. Rules are re-validated every time the cache is read, never trusted blindly.
 */
export function saveCategoryCache(rows: RawCategoryRow[]): void {
  appStorage.set(KEY, JSON.stringify({ savedAt: Date.now(), rows }));
}

export function loadCategoryCache(): RawCategoryRow[] | null {
  const text = appStorage.getString(KEY);
  if (!text) {
    return null;
  }
  try {
    const parsed = JSON.parse(text) as { rows?: RawCategoryRow[] };
    return Array.isArray(parsed.rows) ? parsed.rows : null;
  } catch {
    return null;
  }
}

/** Call after the user changes categories, designs, rates or rules, or signs out. */
export function clearCategoryCache(): void {
  appStorage.remove(KEY);
}
