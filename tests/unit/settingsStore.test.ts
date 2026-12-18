import i18n, { initI18n } from '@/i18n';
import { useSettingsStore } from '@/store/settingsStore';

describe('settings store', () => {
  beforeAll(() => {
    initI18n('en');
  });

  it('defaults to English', () => {
    expect(useSettingsStore.getState().language).toBe('en');
    expect(i18n.t('tabs.home')).toBe('Home');
  });

  it('switches the UI language and persists it', async () => {
    useSettingsStore.getState().setLanguage('gu');
    expect(useSettingsStore.getState().language).toBe('gu');
    await Promise.resolve();
    expect(i18n.language).toBe('gu');
    expect(i18n.t('tabs.home')).toBe('હોમ');
    const saved = JSON.parse(
      require('@/services/storage/appStorage').appStorage.getString('settings'),
    );
    expect(saved.state.language).toBe('gu');
  });

  it('ignores unsupported languages and keeps PDF language independent', () => {
    useSettingsStore.getState().setLanguage('fr' as never);
    expect(useSettingsStore.getState().language).toBe('gu');
    useSettingsStore.getState().setPdfLanguage('en');
    expect(useSettingsStore.getState().pdfLanguage).toBe('en');
    expect(useSettingsStore.getState().language).toBe('gu');
  });
});
