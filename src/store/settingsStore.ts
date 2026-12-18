import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import i18n, { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@/i18n';
import { zustandStorage } from '@/services/storage/appStorage';
import type { AppLanguage } from '@/theme/typography';

interface SettingsState {
  /** UI language. Changing it never affects calculations or number formats. */
  language: AppLanguage;
  /** Language used when generating a quotation PDF (chosen per PDF later). */
  pdfLanguage: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  setPdfLanguage: (language: AppLanguage) => void;
}

const isSupported = (value: unknown): value is AppLanguage =>
  SUPPORTED_LANGUAGES.includes(value as AppLanguage);

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      language: DEFAULT_LANGUAGE,
      pdfLanguage: DEFAULT_LANGUAGE,
      setLanguage: language => {
        if (!isSupported(language)) {
          return;
        }
        set({ language });
        i18n.changeLanguage(language).catch(() => undefined);
      },
      setPdfLanguage: pdfLanguage => {
        if (isSupported(pdfLanguage)) {
          set({ pdfLanguage });
        }
      },
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => zustandStorage),
      partialize: ({ language, pdfLanguage }) => ({ language, pdfLanguage }),
    },
  ),
);
