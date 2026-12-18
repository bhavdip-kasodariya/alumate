import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/**
 * Plain MMKV instance for non-sensitive data: preferences, cached
 * configuration (categories, rates). Supabase stays the source of truth.
 */
export const appStorage = createMMKV({ id: 'alumate.app' });

/** Adapter so Zustand's `persist` middleware can use MMKV (synchronous). */
export const zustandStorage: StateStorage = {
  getItem: name => appStorage.getString(name) ?? null,
  setItem: (name, value) => appStorage.set(name, value),
  removeItem: name => {
    appStorage.remove(name);
  },
};
