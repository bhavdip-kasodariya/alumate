import { useEffect } from 'react';
import { AppState } from 'react-native';
import { getSupabase, isSupabaseConfigured } from '@/services/supabase/client';

/**
 * Refreshes the auth token only while the app is in the foreground
 * (recommended by supabase-js for React Native). Cleans up its listener.
 */
export function useSupabaseAutoRefresh() {
  useEffect(() => {
    if (!isSupabaseConfigured) {
      return undefined;
    }
    const supabase = getSupabase();
    if (AppState.currentState === 'active') {
      supabase.auth.startAutoRefresh();
    }
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
    });
    return () => {
      subscription.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, []);
}
