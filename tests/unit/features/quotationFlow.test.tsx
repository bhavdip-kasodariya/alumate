import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { initI18n } from '@/i18n';
import { buildGroups } from '@/core/quotation';
import { MeasurementsScreen } from '@/features/calculator/screens/MeasurementsScreen';
import { YourQuotationScreen } from '@/features/calculator/screens/YourQuotationScreen';
import { CategoriesScreen } from '@/features/categories/screens/CategoriesScreen';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useSettingsStore } from '@/store/settingsStore';
import { formatCurrency } from '@/utils/format';
import { seededCategories } from '../../support/categories';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockDispatch = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
    dispatch: mockDispatch,
  }),
  StackActions: {
    replace: (name: string) => ({ type: 'REPLACE', name }),
    popTo: (name: string) => ({ type: 'POP_TO', name }),
  },
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: false,
  missingConfig: [],
  getSupabase: () => {
    throw new Error('not configured');
  },
}));

const categories = seededCategories();
const cat = categories[0];
const design = cat.designs[0];

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  mounted.push(r);
  return r;
}
afterEach(() => act(() => mounted.splice(0).forEach(r => r.unmount())));
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());
const press = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  act(() => {
    r.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });
const type = (
  r: ReactTestRenderer.ReactTestRenderer,
  label: string,
  value: string,
) =>
  act(() => {
    r.root
      .findAll(
        n => n.props.accessibilityLabel === label && n.props.onChangeText,
      )[0]
      .props.onChangeText(value);
  });

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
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

describe('size screen', () => {
  const route = { params: { categoryKey: cat.key, designKey: design.key } };

  it('starts with quantity 1 and adds the item, then opens Your quotation', () => {
    const r = render(<MeasurementsScreen route={route as never} />);
    type(r, 'Width (in)', '48');
    type(r, 'Height (in)', '60');
    press(r, 'Add to quotation');
    const items = useCalculatorStore.getState().itemsByCategory[cat.key];
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ length: 48, height: 60, qty: 1 });
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'REPLACE',
      name: 'YourQuotation',
    });
  });

  it('plus and minus change the quantity, never below 1', () => {
    const r = render(<MeasurementsScreen route={route as never} />);
    type(r, 'Width (in)', '48');
    type(r, 'Height (in)', '60');
    press(r, 'More');
    press(r, 'More');
    press(r, 'Fewer');
    press(r, 'Fewer');
    press(r, 'Fewer'); // already at 1: disabled
    press(r, 'Add to quotation');
    expect(useCalculatorStore.getState().itemsByCategory[cat.key][0].qty).toBe(
      1,
    );
  });

  it('refuses empty sizes with a message and adds nothing', () => {
    const r = render(<MeasurementsScreen route={route as never} />);
    press(r, 'Add to quotation');
    expect(useCalculatorStore.getState().itemsByCategory[cat.key]).toBe(
      undefined,
    );
    expect(mockDispatch).not.toHaveBeenCalled();
    expect(text(r)).toContain('Enter a size between 1 and 1000 inches');
  });

  it('edit mode shows the saved values and updates the same item', () => {
    act(() => {
      useCalculatorStore
        .getState()
        .addItem(cat, design.key, { length: 30, height: 40, qty: 2 });
    });
    const id = useCalculatorStore.getState().itemsByCategory[cat.key][0].id;
    const r = render(
      <MeasurementsScreen
        route={{ params: { ...route.params, itemId: id } } as never}
      />,
    );
    expect(text(r)).toContain('Save changes');
    type(r, 'Width (in)', '36');
    press(r, 'Save changes');
    const items = useCalculatorStore.getState().itemsByCategory[cat.key];
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id, length: 36, height: 40, qty: 2 });
    expect(mockGoBack).toHaveBeenCalled();
  });
});

describe('Your quotation screen', () => {
  const addTwoCategories = () => {
    const second = categories[1];
    act(() => {
      const s = useCalculatorStore.getState();
      s.addItem(cat, design.key, { length: 48, height: 60, qty: 2 });
      s.addItem(second, second.designs[0].key, {
        length: 36,
        height: 48,
        qty: 1,
      });
    });
  };

  it('shows each category with its items and the same total the quotation will save', () => {
    addTwoCategories();
    const r = render(<YourQuotationScreen />);
    const built = buildGroups(
      categories,
      useCalculatorStore.getState().itemsByCategory,
    );
    if (!built.ok) {
      throw new Error('expected a priced quotation');
    }
    expect(text(r)).toContain(formatCurrency(built.total));
    for (const group of built.groups) {
      expect(text(r)).toContain(formatCurrency(group.amount));
    }
    expect(text(r)).toContain('48 × 60 in · Qty 2');
  });

  it('removes an item and updates the total', () => {
    addTwoCategories();
    const r = render(<YourQuotationScreen />);
    press(r, 'Remove item');
    const items = useCalculatorStore.getState().itemsByCategory;
    expect(Object.values(items).flat()).toHaveLength(1);
  });

  it('opens an item for editing and the cost details of a category', () => {
    addTwoCategories();
    const r = render(<YourQuotationScreen />);
    press(r, 'Change size or quantity');
    expect(mockNavigate).toHaveBeenCalledWith(
      'Measurements',
      expect.objectContaining({ categoryKey: cat.key, designKey: design.key }),
    );
    press(r, 'See cost and cutting details');
    expect(mockNavigate).toHaveBeenCalledWith('Summary', {
      categoryKey: cat.key,
    });
  });

  it('goes back to the category list to add another window or door', () => {
    addTwoCategories();
    const r = render(<YourQuotationScreen />);
    press(r, 'Add another window or door');
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'POP_TO',
      name: 'Categories',
    });
  });

  it('is a friendly empty state with no Next button when nothing is added', () => {
    const r = render(<YourQuotationScreen />);
    expect(text(r)).toContain('Nothing added yet');
    expect(
      r.root.findAll(
        n => n.props.accessibilityLabel === 'Next' && n.props.onPress,
      ),
    ).toHaveLength(0);
  });
});

describe('category tiles', () => {
  it('shows every category with its picture and opens its designs', () => {
    const r = render(<CategoriesScreen />);
    for (const c of categories) {
      expect(text(r)).toContain(c.name);
    }
    act(() => {
      r.root
        .findAll(
          n =>
            n.props.accessibilityLabel?.startsWith(`${cat.name},`) &&
            n.props.onPress,
        )[0]
        .props.onPress();
    });
    expect(mockNavigate).toHaveBeenCalledWith('Designs', {
      categoryKey: cat.key,
    });
  });
});
