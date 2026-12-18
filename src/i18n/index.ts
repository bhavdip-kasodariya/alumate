import 'intl-pluralrules'; // Hermes has no Intl.PluralRules; i18next needs it for plurals
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { AppLanguage } from '@/theme/typography';
import en from './locales/en.json';
import gu from './locales/gu.json';

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['en', 'gu'];
export const DEFAULT_LANGUAGE: AppLanguage = 'en';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}

/**
 * Initialises i18next synchronously with bundled resources so the first render
 * is already translated. Add a language by adding a JSON file and listing it
 * here and in SUPPORTED_LANGUAGES / the AppLanguage type.
 */
export function initI18n(language: AppLanguage = DEFAULT_LANGUAGE) {
  if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
      resources: { en: { translation: en }, gu: { translation: gu } },
      lng: language,
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: [...SUPPORTED_LANGUAGES],
      interpolation: { escapeValue: false }, // React Native escapes by itself
      returnNull: false,
    });
  }
  return i18n;
}

export default i18n;
