import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSupabaseAutoRefresh } from '@/hooks/useSupabaseAutoRefresh';
import { initI18n } from '@/i18n';
import { useAuthStore } from '@/store/authStore';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useProfileStore } from '@/store/profileStore';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { useSettingsStore } from '@/store/settingsStore';

// MMKV hydrates the settings store synchronously, so the saved language is
// known before the first render and there is no flash of the wrong language.
initI18n(useSettingsStore.getState().language);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const initializeAuth = useAuthStore(s => s.initialize);
  useSupabaseAutoRefresh();
  useEffect(() => initializeAuth(), [initializeAuth]);

  const status = useAuthStore(s => s.status);
  const devPreview = useAuthStore(s => s.devPreview);
  const signedIn = status === 'signedIn' || devPreview;

  // Load the user's categories and rates once signed in; clear everything on sign-out.
  useEffect(() => {
    if (signedIn) {
      useConfigStore.getState().load();
      useProfileStore.getState().load();
    } else if (status === 'signedOut') {
      useConfigStore.getState().reset();
      useCalculatorStore.getState().reset();
      useProfileStore.getState().reset();
      useQuotationDraftStore.getState().reset();
    }
  }, [signedIn, status]);

  return <SafeAreaProvider>{children}</SafeAreaProvider>;
}
