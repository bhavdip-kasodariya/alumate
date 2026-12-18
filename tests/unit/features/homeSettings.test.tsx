import React from 'react';
import { Image } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { initI18n } from '@/i18n';
import { AppTabBar } from '@/app/navigation/AppTabBar';
import { HomeScreen } from '@/features/dashboard/screens/HomeScreen';
import { RatesScreen } from '@/features/materials/screens/RatesScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import * as quotationsApi from '@/features/quotations/api';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useProfileStore } from '@/store/profileStore';
import { useSettingsStore } from '@/store/settingsStore';
import { categories } from '../../support/quotations';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
  useFocusEffect: (cb: () => void) => {
    const react = jest.requireActual('react');
    react.useEffect(cb, [cb]);
  },
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({}),
}));
jest.mock('@/features/quotations/api');

const quotations = quotationsApi as jest.Mocked<typeof quotationsApi>;

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
async function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(element);
  });
  mounted.push(r);
  return r;
}
afterEach(() => act(() => mounted.splice(0).forEach(r => r.unmount())));
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());
const press = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  act(async () => {
    r.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
  act(() => {
    useSettingsStore.getState().setLanguage('en');
    useConfigStore.setState({
      status: 'ready',
      categories,
      invalid: [],
      fromCache: false,
    });
    useCalculatorStore.getState().reset();
  });
  quotations.listQuotations.mockResolvedValue({
    items: [
      {
        id: 'q1',
        number: 'QT-0001',
        customerName: 'Ramesh Patel',
        updatedAt: '2026-12-18T10:00:00Z',
        total: 45489,
        status: 'completed',
      },
    ],
    hasMore: false,
  } as never);
});

describe('Home', () => {
  it('has one New quotation button and no separate Quick calculation', async () => {
    const r = await render(<HomeScreen />);
    expect(text(r)).not.toContain('Quick calculation');
    const starts = r.root.findAll(
      n => n.props.accessibilityLabel === 'New quotation' && n.props.onPress,
    );
    expect(starts.length).toBe(1);
  });

  it('starts the one flow at the categories', async () => {
    const r = await render(<HomeScreen />);
    await press(r, 'New quotation');
    expect(mockNavigate).toHaveBeenCalledWith('Categories');
  });

  it('does not repeat the category list', async () => {
    const r = await render(<HomeScreen />);
    for (const category of categories) {
      expect(text(r)).not.toContain(category.name);
    }
  });

  it('shows the recent quotations and opens one', async () => {
    const r = await render(<HomeScreen />);
    expect(text(r)).toContain('Ramesh Patel');
    await press(
      r,
      r.root.findAll(
        n =>
          typeof n.props.accessibilityLabel === 'string' &&
          n.props.accessibilityLabel.includes('Ramesh Patel') &&
          n.props.onPress,
      )[0].props.accessibilityLabel,
    );
    expect(mockNavigate).toHaveBeenCalledWith('QuotationDetail', {
      quotationId: 'q1',
    });
  });

  it('View all opens the Quotations tab', async () => {
    const r = await render(<HomeScreen />);
    await press(r, 'View all');
    expect(mockNavigate).toHaveBeenCalledWith('Main', {
      screen: 'Quotations',
    });
  });

  it('has shortcuts to Customers and Rates', async () => {
    const r = await render(<HomeScreen />);
    await press(r, 'Customers');
    expect(mockNavigate).toHaveBeenCalledWith('Main', { screen: 'Customers' });
    await press(r, 'Update rates');
    expect(mockNavigate).toHaveBeenCalledWith('Rates');
  });
});

describe('Settings', () => {
  const profileState = {
    status: 'ready',
    profile: {
      fullName: 'Ramesh Patel',
      businessName: 'Shree',
      logoData: '',
    },
  } as never;
  beforeEach(() => {
    useProfileStore.setState(profileState);
  });

  it('is grouped: Prices, My business, Products, Language', async () => {
    const r = await render(<SettingsScreen />);
    const t = text(r);
    const order = ['Prices', 'My business', 'Products', 'Language'].map(h =>
      t.indexOf(`"${h}"`),
    );
    expect(order.every(i => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('shows the user card on top and opens Profile from it', async () => {
    const r = await render(<SettingsScreen />);
    expect(text(r)).toContain('Ramesh Patel');
    expect(text(r)).toContain('RP'); // initials, no logo yet
    await press(r, 'Profile and password');
    expect(mockNavigate).toHaveBeenCalledWith('Profile');
  });

  it('asks for a name instead of printing the e-mail address as the title', async () => {
    useProfileStore.setState({
      status: 'ready',
      profile: { fullName: '', businessName: '', logoData: '' },
    } as never);
    const r = await render(<SettingsScreen />);
    expect(text(r)).toContain('Add your name');
  });

  it('uses the business logo as the picture when there is one', async () => {
    const png =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
    useProfileStore.setState({
      status: 'ready',
      profile: { fullName: '', businessName: 'Shree', logoData: png },
    } as never);
    const r = await render(<SettingsScreen />);
    expect(r.root.findAllByType(Image)[0].props.source).toEqual({ uri: png });
    expect(text(r)).toContain('Shree');
  });

  it('opens Rates, Business and Manage categories', async () => {
    const r = await render(<SettingsScreen />);
    await press(r, 'Material rates');
    expect(mockNavigate).toHaveBeenCalledWith('Rates');
    await press(r, 'Business & quotation settings');
    expect(mockNavigate).toHaveBeenCalledWith('BusinessSettings');
    await press(r, 'Manage categories');
    expect(mockNavigate).toHaveBeenCalledWith('ManageCategories');
  });

  it('marks Manage categories as advanced', async () => {
    const r = await render(<SettingsScreen />);
    expect(text(r)).toContain('Advanced');
  });

  it('shows the current languages and changes them from a list', async () => {
    const r = await render(<SettingsScreen />);
    expect(text(r)).toContain('English');
    await press(r, 'App language');
    const gujarati = r.root.findAll(
      n => n.props.accessibilityRole === 'radio' && n.props.onPress,
    )[1];
    await act(async () => gujarati.props.onPress());
    expect(useSettingsStore.getState().language).toBe('gu');
    expect(useSettingsStore.getState().pdfLanguage).toBe('en'); // PDF language is separate
    await act(async () => useSettingsStore.getState().setLanguage('en'));
  });

  it('changes the quotation PDF language on its own', async () => {
    const r = await render(<SettingsScreen />);
    await press(r, 'Quotation PDF language');
    const gujarati = r.root.findAll(
      n => n.props.accessibilityRole === 'radio' && n.props.onPress,
    )[1];
    await act(async () => gujarati.props.onPress());
    expect(useSettingsStore.getState().pdfLanguage).toBe('gu');
    expect(useSettingsStore.getState().language).toBe('en');
    await act(async () => useSettingsStore.getState().setPdfLanguage('en'));
  });

  it('asks before logging out', async () => {
    const r = await render(<SettingsScreen />);
    expect(text(r)).not.toContain('Log out?');
    await press(r, 'Log out');
    expect(text(r)).toContain('Log out?');
  });

  it('shows the Gujarati group names', async () => {
    await act(async () => useSettingsStore.getState().setLanguage('gu'));
    const r = await render(<SettingsScreen />);
    for (const heading of ['ભાવ', 'મારો વ્યવસાય', 'પ્રોડક્ટ', 'ભાષા']) {
      expect(text(r)).toContain(heading);
    }
  });
});

describe('Rates', () => {
  it('has a back button now that it is not a tab', async () => {
    const r = await render(<RatesScreen />);
    await press(r, 'Back');
    expect(mockGoBack).toHaveBeenCalled();
  });
});

describe('Tab bar', () => {
  it('has four tabs and no Rates tab', async () => {
    const routes = ['Home', 'Quotations', 'Customers', 'Settings'].map(
      name => ({ key: name, name }),
    );
    const r = await render(
      <AppTabBar
        state={{ index: 0, routes } as never}
        navigation={{ emit: () => ({ defaultPrevented: false }) } as never}
        descriptors={{} as never}
        insets={{ top: 0, bottom: 0, left: 0, right: 0 }}
      />,
    );
    const tabs = r.root.findAll(
      n => n.props.accessibilityRole === 'tab' && typeof n.type === 'string',
    );
    expect(tabs.map(n => n.props.accessibilityLabel)).toEqual([
      'Home',
      'Quotations',
      'Customers',
      'Settings',
    ]);
  });
});

describe('Phase D wording', () => {
  it('uses the same words for the filters as for the status badges', () => {
    const i18n = jest.requireActual('i18next');
    for (const lng of ['en', 'gu']) {
      expect(i18n.t('quotations.filterDraft', { lng })).toBe(
        i18n.t('quotations.statusDraft', { lng }),
      );
      expect(i18n.t('quotations.filterCompleted', { lng })).toBe(
        i18n.t('quotations.statusCompleted', { lng }),
      );
    }
  });

  it('tells the user the allowed range for sizes and quantity', () => {
    const i18n = jest.requireActual('i18next');
    expect(i18n.t('calculator.sizeError', { min: 1, max: 1000 })).toBe(
      'Enter a size between 1 and 1000 inches',
    );
    expect(i18n.t('calculator.qtyError', { min: 1, max: 9999 })).toBe(
      'Enter a quantity between 1 and 9999',
    );
  });
});
