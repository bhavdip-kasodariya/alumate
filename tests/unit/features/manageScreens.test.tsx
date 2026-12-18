import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { initI18n } from '@/i18n';
import { CategoryEditScreen } from '@/features/categories/screens/CategoryEditScreen';
import { ManageCategoriesScreen } from '@/features/categories/screens/ManageCategoriesScreen';
import * as api from '@/features/categories/manage/manageApi';
import { useSettingsStore } from '@/store/settingsStore';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
  // Run the focus effect once on mount, like opening the screen.
  useFocusEffect: (effect: () => void) => {
    const R = jest.requireActual('react');
    R.useEffect(effect, [effect]);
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
jest.mock('@/features/categories/manage/manageApi', () => ({
  fetchManagedCategories: jest.fn(),
  saveCategory: jest.fn(),
  saveCategoryOrder: jest.fn(),
  duplicateCategory: jest.fn(),
  deleteCategory: jest.fn(),
  refreshConfig: jest.fn(async () => undefined),
}));

const mocked = api as jest.Mocked<typeof api>;
const design = (id: string, order: number) => ({
  id,
  key: id,
  name: `Design ${id}`,
  nameGu: null,
  displayOrder: order,
  isActive: true,
});
const list = [
  {
    id: 'c1',
    key: 'domal',
    name: 'DOMAL',
    nameGu: null,
    displayOrder: 1,
    isActive: true,
    designs: [design('d1', 1), design('d2', 2)],
  },
  {
    id: 'c2',
    key: 'r_40',
    name: 'R 40',
    nameGu: null,
    displayOrder: 2,
    isActive: false,
    designs: [],
  },
];

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
async function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(element);
  });
  mounted.push(r);
  return r;
}
afterEach(() => {
  act(() => mounted.splice(0).forEach(r => r.unmount()));
});
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll(n => n.props.accessibilityLabel === label && n.props.onPress);

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
  act(() => useSettingsStore.getState().setLanguage('en'));
  mocked.fetchManagedCategories.mockResolvedValue(
    JSON.parse(JSON.stringify(list)),
  );
});

describe('ManageCategoriesScreen', () => {
  it('lists every category and marks the hidden one', async () => {
    const r = await render(<ManageCategoriesScreen />);
    expect(text(r)).toContain('DOMAL');
    expect(text(r)).toContain('R 40');
    expect(text(r)).toContain('Hidden');
  });

  it('shows a retry state when loading fails', async () => {
    mocked.fetchManagedCategories.mockRejectedValue(new Error('offline'));
    const r = await render(<ManageCategoriesScreen />);
    expect(text(r)).toContain('Could not load the categories');
  });

  it('moves a category down, saves the new order and reloads the app config', async () => {
    const r = await render(<ManageCategoriesScreen />);
    await act(async () => {
      byLabel(r, 'Move down')[0].props.onPress();
    });
    expect(mocked.saveCategoryOrder).toHaveBeenCalledWith({}, ['c2', 'c1']);
    expect(mocked.refreshConfig).toHaveBeenCalled();
  });

  it('puts the order back and says so when saving the order fails', async () => {
    mocked.saveCategoryOrder.mockRejectedValue(new Error('offline'));
    const r = await render(<ManageCategoriesScreen />);
    await act(async () => {
      byLabel(r, 'Move down')[0].props.onPress();
    });
    expect(text(r)).toContain('Could not change the order');
    expect(mocked.refreshConfig).not.toHaveBeenCalled();
  });
});

describe('CategoryEditScreen', () => {
  it('edit mode: saves the changed name and goes back after refreshing', async () => {
    const r = await render(
      <CategoryEditScreen route={{ params: { categoryId: 'c1' } } as never} />,
    );
    expect(text(r)).toContain('Design d1');
    const nameInput = r.root.findAll(
      n => n.props.value === 'DOMAL' && n.props.onChangeText,
    )[0];
    await act(async () => nameInput.props.onChangeText('DOMAL PLUS'));
    await act(async () => {
      byLabel(r, 'Save')[0].props.onPress();
    });
    expect(mocked.saveCategory).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ id: 'c1', name: 'DOMAL PLUS' }),
    );
    expect(mocked.refreshConfig).toHaveBeenCalled();
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('edit mode: a blank name is refused and nothing is saved', async () => {
    const r = await render(
      <CategoryEditScreen route={{ params: { categoryId: 'c1' } } as never} />,
    );
    const nameInput = r.root.findAll(
      n => n.props.value === 'DOMAL' && n.props.onChangeText,
    )[0];
    await act(async () => nameInput.props.onChangeText('   '));
    await act(async () => {
      byLabel(r, 'Save')[0].props.onPress();
    });
    expect(mocked.saveCategory).not.toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('edit mode: shows a failure message and stays on the screen', async () => {
    mocked.saveCategory.mockRejectedValue(new Error('offline'));
    const r = await render(
      <CategoryEditScreen route={{ params: { categoryId: 'c1' } } as never} />,
    );
    await act(async () => {
      byLabel(r, 'Save')[0].props.onPress();
    });
    expect(text(r)).toContain('Could not save');
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('add mode: needs a source and a name, then copies', async () => {
    const r = await render(
      <CategoryEditScreen route={{ params: {} } as never} />,
    );
    await act(async () => {
      byLabel(r, 'Create category')[0].props.onPress();
    });
    expect(mocked.duplicateCategory).not.toHaveBeenCalled();
    expect(text(r)).toContain('Please fill this in');
  });
});
