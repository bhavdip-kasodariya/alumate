import { useCallback } from 'react';
import type { CategoryConfig } from '@/core/configuration';
import { useConfigStore } from '@/store/configStore';
import { useSettingsStore } from '@/store/settingsStore';

/** Pick the Gujarati name when the app is in Gujarati and one exists; otherwise the main name. */
export function useLocalizedName() {
  const language = useSettingsStore(s => s.language);
  return useCallback(
    (entity: { name: string; nameGu: string | null }) =>
      language === 'gu' && entity.nameGu ? entity.nameGu : entity.name,
    [language],
  );
}

export function useCategory(key: string): CategoryConfig | undefined {
  return useConfigStore(s => s.categories.find(c => c.key === key));
}
