import type { SupabaseClient } from '@supabase/supabase-js';
import {
  deleteCategory,
  duplicateCategory,
  fetchManagedCategories,
  saveCategory,
  saveCategoryOrder,
  type ManagedCategory,
} from '@/features/categories/manage/manageApi';

type Result = { data: unknown; error: unknown };
type Call = [string, unknown[]];

/** Recording stand-in for the Supabase query builder. `failOn` makes every call on that table fail. */
function fakeClient(result: Result = { data: [], error: null }, failOn = '') {
  const calls: Call[] = [];
  let table = '';
  const builder: Record<string, unknown> = {};
  for (const name of ['select', 'order', 'update', 'delete', 'eq']) {
    builder[name] = (...args: unknown[]) => {
      calls.push([`${table}.${name}`, args]);
      return builder;
    };
  }
  builder.then = (resolve: (r: Result) => unknown) =>
    resolve(
      table === failOn ? { data: null, error: new Error('failed') } : result,
    );
  const client = {
    from: (name: string) => {
      table = name;
      return builder;
    },
    rpc: async (fn: string, args: unknown) => {
      calls.push([`rpc.${fn}`, [args]]);
      return result;
    },
  };
  return { client: client as unknown as SupabaseClient, calls };
}
const callsTo = (calls: Call[], name: string) =>
  calls.filter(([n]) => n === name).map(([, a]) => a);

const category: ManagedCategory = {
  id: 'c1',
  key: 'domal',
  name: '  Domal  ',
  nameGu: '   ',
  displayOrder: 1,
  isActive: false,
  designs: [
    {
      id: 'd1',
      key: 'two_track',
      name: ' 2 Track ',
      nameGu: 'બે ટ્રેક',
      displayOrder: 2,
      isActive: true,
    },
  ],
};

describe('fetchManagedCategories', () => {
  it('returns every category, inactive ones too, sorted with designs sorted', async () => {
    const { client, calls } = fakeClient({
      error: null,
      data: [
        {
          id: 'b',
          key: 'b',
          name: 'B',
          name_gu: null,
          display_order: 2,
          is_active: false,
          window_designs: [],
        },
        {
          id: 'a',
          key: 'a',
          name: 'A',
          name_gu: 'અ',
          display_order: 1,
          is_active: true,
          window_designs: [
            {
              id: 'd2',
              key: 'y',
              name: 'Y',
              name_gu: null,
              display_order: 2,
              is_active: true,
            },
            {
              id: 'd1',
              key: 'x',
              name: 'X',
              name_gu: null,
              display_order: 1,
              is_active: false,
            },
          ],
        },
      ],
    });
    const result = await fetchManagedCategories(client);
    expect(result.map(c => c.id)).toEqual(['a', 'b']);
    expect(result[1].isActive).toBe(false);
    expect(result[0].designs.map(d => d.id)).toEqual(['d1', 'd2']);
    expect(callsTo(calls, 'product_categories.eq')).toHaveLength(0); // no is_active filter
  });

  it('raises a database error', async () => {
    const { client } = fakeClient({ data: null, error: new Error('rls') });
    await expect(fetchManagedCategories(client)).rejects.toThrow('rls');
  });
});

describe('saveCategory', () => {
  it('saves trimmed names (blank Gujarati becomes empty) and each design', async () => {
    const { client, calls } = fakeClient();
    await saveCategory(client, category);
    expect(callsTo(calls, 'product_categories.update')[0][0]).toEqual({
      name: 'Domal',
      name_gu: null,
      is_active: false,
    });
    expect(callsTo(calls, 'window_designs.update')[0][0]).toEqual({
      name: '2 Track',
      name_gu: 'બે ટ્રેક',
      display_order: 2,
      is_active: true,
    });
    expect(callsTo(calls, 'window_designs.eq')[0]).toEqual(['id', 'd1']);
  });

  it('stops and raises when a design cannot be saved', async () => {
    const { client } = fakeClient(undefined, 'window_designs');
    await expect(saveCategory(client, category)).rejects.toThrow('failed');
  });
});

describe('saveCategoryOrder', () => {
  it('stores positions 1..n in the given order', async () => {
    const { client, calls } = fakeClient();
    await saveCategoryOrder(client, ['z', 'y', 'x']);
    expect(callsTo(calls, 'product_categories.update').map(a => a[0])).toEqual([
      { display_order: 1 },
      { display_order: 2 },
      { display_order: 3 },
    ]);
    expect(callsTo(calls, 'product_categories.eq').map(a => a[1])).toEqual([
      'z',
      'y',
      'x',
    ]);
  });
});

describe('duplicateCategory', () => {
  it('calls the database function and returns the new id', async () => {
    const { client, calls } = fakeClient({ data: 'new-id', error: null });
    await expect(duplicateCategory(client, 'c1', ' Copy ', '')).resolves.toBe(
      'new-id',
    );
    expect(callsTo(calls, 'rpc.duplicate_category')[0][0]).toEqual({
      p_source: 'c1',
      p_name: 'Copy',
      p_name_gu: null,
    });
  });
  it('raises a failed copy', async () => {
    const { client } = fakeClient({ data: null, error: new Error('nope') });
    await expect(duplicateCategory(client, 'c1', 'x', '')).rejects.toThrow(
      'nope',
    );
  });
});

describe('deleteCategory', () => {
  it('deletes by id and raises errors', async () => {
    const { client, calls } = fakeClient();
    await deleteCategory(client, 'c1');
    expect(callsTo(calls, 'product_categories.delete')).toHaveLength(1);
    expect(callsTo(calls, 'product_categories.eq')[0]).toEqual(['id', 'c1']);
    const failing = fakeClient(undefined, 'product_categories').client;
    await expect(deleteCategory(failing, 'c1')).rejects.toThrow('failed');
  });
});
