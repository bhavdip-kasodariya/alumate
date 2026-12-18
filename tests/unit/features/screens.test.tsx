import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import i18n from 'i18next';
import { blockLimit } from '@/core/calculation';
import { CategoryRatesScreen } from '@/features/materials/screens/CategoryRatesScreen';
import { MeasurementsScreen } from '@/features/calculator/screens/MeasurementsScreen';
import { SummaryScreen } from '@/features/calculator/screens/SummaryScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { initI18n } from '@/i18n';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useSettingsStore } from '@/store/settingsStore';
import { seededCategories } from '../../support/categories';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: false,
  missingConfig: ['SUPABASE_ANON_KEY'],
  getSupabase: () => {
    throw new Error('not configured');
  },
}));

const categories = seededCategories();
const cat = categories[0];

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  mounted.push(r);
  return r;
}
// Unmount between tests so old screens stop reacting to store changes.
afterEach(() => {
  act(() => mounted.splice(0).forEach(r => r.unmount()));
});
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());

beforeAll(() => initI18n('en'));
beforeEach(() => {
  mockNavigate.mockReset();
  act(() => {
    useSettingsStore.getState().setLanguage('en');
    useCalculatorStore.getState().reset();
    useConfigStore.setState({
      status: 'ready',
      categories,
      invalid: [],
      fromCache: false,
    });
  });
});

describe('MeasurementsScreen block limit', () => {
  const fillBlock = () => {
    const limit = blockLimit(cat.rule, cat.designs[0].blockIndex);
    for (let i = 0; i < limit; i++) {
      act(() => {
        useCalculatorStore
          .getState()
          .addItem(cat, 'design_0', { length: 48, height: 60, qty: 1 });
      });
    }
    return limit;
  };
  const route = { params: { categoryKey: cat.key, designKey: 'design_0' } };

  it.each(['en', 'gu'] as const)(
    'shows the limit message in %s when the block is full',
    language => {
      const limit = fillBlock();
      act(() => useSettingsStore.getState().setLanguage(language));
      const r = render(<MeasurementsScreen route={route as never} />);
      const expected = i18n.t('validation.blockLimitReached', {
        limit,
        block: cat.designs[0].name,
        lng: language,
      });
      expect(expected).not.toContain('validation.blockLimitReached');
      expect(text(r)).toContain(JSON.stringify(expected).slice(1, -1));
    },
  );

  it('does not show the limit message while there is room', () => {
    const r = render(<MeasurementsScreen route={route as never} />);
    const limit = blockLimit(cat.rule, cat.designs[0].blockIndex);
    const msg = i18n.t('validation.blockLimitReached', {
      limit,
      block: cat.designs[0].name,
    });
    expect(text(r)).not.toContain(JSON.stringify(msg).slice(1, -1));
  });
});

describe('SummaryScreen', () => {
  it('renders the amount for entered items without crashing', () => {
    act(() => {
      useCalculatorStore
        .getState()
        .addItem(cat, 'design_0', { length: 48, height: 60, qty: 2 });
    });
    const r = render(
      <SummaryScreen route={{ params: { categoryKey: cat.key } } as never} />,
    );
    expect(text(r)).toContain('₹');
  });

  it('shows the empty state when there are no items', () => {
    const r = render(
      <SummaryScreen route={{ params: { categoryKey: cat.key } } as never} />,
    );
    expect(text(r)).toContain(i18n.t('summary.noItemsTitle'));
  });
});

describe('CategoryRatesScreen', () => {
  it('lists every rate of the category with its sheet cell', () => {
    const r = render(
      <CategoryRatesScreen
        route={{ params: { categoryKey: cat.key } } as never}
      />,
    );
    for (const p of cat.rule.parameters.slice(0, 3)) {
      expect(text(r)).toContain(i18n.t('rates.rateCell', { cell: p.cell }));
    }
  });
});

describe('LoginScreen', () => {
  it('warns that configuration is missing when Supabase is not set up', () => {
    const r = render(<LoginScreen />);
    expect(text(r)).toContain(i18n.t('auth.login'));
    expect(text(r)).toContain(i18n.t('errors.configMissingTitle'));
  });
});
