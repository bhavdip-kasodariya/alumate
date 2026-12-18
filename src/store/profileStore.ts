import { create } from 'zustand';
import { getSupabase, isSupabaseConfigured } from '@/services/supabase/client';
import {
  fetchProfile,
  updateProfile,
  type Profile,
} from '@/features/settings/profileApi';

interface ProfileState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  profile: Profile | null;
  load: () => Promise<void>;
  /** Returns false (and keeps the old values) when saving failed. */
  save: (profile: Profile) => Promise<boolean>;
  reset: () => void;
}

export const useProfileStore = create<ProfileState>()((set, get) => ({
  status: 'idle',
  profile: null,
  load: async () => {
    if (!isSupabaseConfigured) {
      set({ status: 'error' });
      return;
    }
    if (get().status === 'loading') {
      return;
    }
    set({ status: 'loading' });
    try {
      set({ status: 'ready', profile: await fetchProfile(getSupabase()) });
    } catch (error) {
      if (__DEV__) {
        console.warn(
          '[profile] load failed:',
          (error as Error)?.message ?? error,
        );
      }
      set({ status: 'error' });
    }
  },
  save: async profile => {
    try {
      const saved = await updateProfile(getSupabase(), profile);
      set({ profile: saved, status: 'ready' });
      return true;
    } catch {
      return false;
    }
  },
  reset: () => set({ status: 'idle', profile: null }),
}));
