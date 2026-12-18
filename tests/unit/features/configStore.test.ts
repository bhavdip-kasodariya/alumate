import { clearCategoryCache } from '@/core/configuration';
import { useConfigStore } from '@/store/configStore';
import { seededCategories } from '../../support/categories';

const mockFetch = jest.fn();
const mockUpdate = jest.fn();

jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({
    from: () => ({
      update: (v: unknown) => ({
        eq: () => ({
          eq: () => ({ select: () => mockUpdate(v) }),
        }),
      }),
    }),
  }),
}));
jest.mock('@/core/configuration', () => ({
  ...jest.requireActual('@/core/configuration'),
  fetchCategoryConfig: (...a: unknown[]) => mockFetch(...a),
}));

const categories = seededCategories();
const cat = categories[0];
const cell = cat.rule.parameters[0].cell;

beforeEach(() => {
  mockFetch.mockReset();
  mockUpdate.mockReset();
  clearCategoryCache();
  useConfigStore.setState({
    status: 'ready',
    categories,
    invalid: [],
    fromCache: false,
  });
});

describe('configStore.load', () => {
  it('stores categories on success', async () => {
    mockFetch.mockResolvedValue({ categories, invalid: [], fromCache: true });
    useConfigStore.getState().reset();
    await useConfigStore.getState().load();
    const s = useConfigStore.getState();
    expect(s.status).toBe('ready');
    expect(s.categories).toHaveLength(11);
    expect(s.fromCache).toBe(true);
  });

  it('goes to the error state when loading fails', async () => {
    mockFetch.mockRejectedValue(new Error('offline'));
    await useConfigStore.getState().load();
    expect(useConfigStore.getState().status).toBe('error');
  });
});

describe('configStore.saveRate', () => {
  it('updates the local rate after exactly one row was saved', async () => {
    mockUpdate.mockResolvedValue({ data: [{ id: 'x' }], error: null });
    const ok = await useConfigStore.getState().saveRate(cat.id, cell, 999);
    expect(ok).toBe(true);
    expect(mockUpdate).toHaveBeenCalledWith({ value: 999 });
    const saved = useConfigStore
      .getState()
      .categories.find(c => c.id === cat.id)!;
    expect(saved.rates[cell]).toBe(999);
    // Other categories are untouched.
    expect(useConfigStore.getState().categories[1].rates).toEqual(
      categories[1].rates,
    );
  });

  it.each([
    ['a database error', { data: null, error: { message: 'x' } }],
    ['no matching row', { data: [], error: null }],
    ['more than one row', { data: [{ id: 1 }, { id: 2 }], error: null }],
  ])('keeps the old rate on %s', async (_name, response) => {
    mockUpdate.mockResolvedValue(response);
    const before = cat.rates[cell];
    const ok = await useConfigStore.getState().saveRate(cat.id, cell, 999);
    expect(ok).toBe(false);
    expect(
      useConfigStore.getState().categories.find(c => c.id === cat.id)!.rates[
        cell
      ],
    ).toBe(before);
  });

  it('keeps the old rate when the request throws', async () => {
    mockUpdate.mockRejectedValue(new Error('network'));
    expect(await useConfigStore.getState().saveRate(cat.id, cell, 5)).toBe(
      false,
    );
  });

  it('rejects unknown categories, unknown cells and non-finite values without calling the server', async () => {
    const { saveRate } = useConfigStore.getState();
    expect(await saveRate('nope', cell, 1)).toBe(false);
    expect(await saveRate(cat.id, 'ZZ99', 1)).toBe(false);
    expect(await saveRate(cat.id, cell, NaN)).toBe(false);
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});
