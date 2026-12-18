import type { SupabaseClient } from '@supabase/supabase-js';
import {
  deleteCustomer,
  getCustomer,
  listCustomers,
  saveCustomer,
} from '@/features/customers/api';
import {
  deleteQuotation,
  getQuotation,
  listQuotations,
  saveQuotation,
} from '@/features/quotations/api';
import { PAGE_SIZE } from '@/services/supabase/search';
import { sampleQuotation } from '../../support/quotations';

type Result = { data: unknown; error: unknown };

/** A recording stand-in for the Supabase query builder: every call is kept, awaiting returns the result. */
function fakeClient(result: Result = { data: [], error: null }) {
  const calls: [string, unknown[]][] = [];
  const builder: Record<string, unknown> = {};
  for (const name of [
    'select',
    'order',
    'range',
    'eq',
    'or',
    'insert',
    'update',
    'delete',
  ]) {
    builder[name] = (...args: unknown[]) => {
      calls.push([name, args]);
      return builder;
    };
  }
  builder.single = async () => result;
  builder.maybeSingle = async () => result;
  builder.then = (resolve: (r: Result) => unknown) => resolve(result);
  const client = {
    from: (table: string) => {
      calls.push(['from', [table]]);
      return builder;
    },
    rpc: async (fn: string, args: unknown) => {
      calls.push(['rpc', [fn, args]]);
      return result;
    },
    auth: {
      getSession: async () => ({
        data: { session: { user: { id: 'user-1' } } },
      }),
    },
  };
  return { client: client as unknown as SupabaseClient, calls };
}

const called = (calls: [string, unknown[]][], name: string) =>
  calls.filter(([n]) => n === name).map(([, a]) => a);

describe('customers api', () => {
  const rows = Array.from({ length: PAGE_SIZE + 1 }, (_, i) => ({
    id: `c${i}`,
  }));

  it('lists one page and reports another when there is an extra row', async () => {
    const { client, calls } = fakeClient({ data: rows, error: null });
    const page = await listCustomers(client, { offset: 20 });
    expect(page.items).toHaveLength(PAGE_SIZE);
    expect(page.hasMore).toBe(true);
    expect(called(calls, 'range')[0]).toEqual([20, 20 + PAGE_SIZE]);
  });

  it('searches by name or phone', async () => {
    const { client, calls } = fakeClient();
    await listCustomers(client, { search: 'ram' });
    expect(called(calls, 'or')[0][0]).toContain('name.ilike.');
    expect(called(calls, 'or')[0][0]).toContain('phone.ilike.');
  });

  it('creates a customer for the signed-in user with trimmed values', async () => {
    const saved = { id: 'c1', name: 'Ramesh' };
    const { client, calls } = fakeClient({ data: saved, error: null });
    const result = await saveCustomer(client, {
      name: '  Ramesh ',
      phone: ' 98250 ',
      email: '',
      address: '',
      notes: '',
    });
    expect(result).toBe(saved);
    expect(called(calls, 'insert')[0][0]).toMatchObject({
      name: 'Ramesh',
      phone: '98250',
      user_id: 'user-1',
    });
  });

  it('updates an existing customer without changing its owner', async () => {
    const { client, calls } = fakeClient({ data: { id: 'c1' }, error: null });
    await saveCustomer(client, {
      id: 'c1',
      name: 'A',
      phone: '',
      email: '',
      address: '',
      notes: '',
    });
    expect(called(calls, 'update')[0][0]).not.toHaveProperty('user_id');
    expect(called(calls, 'eq')[0]).toEqual(['id', 'c1']);
  });

  it('returns null for a customer that does not exist and raises database errors', async () => {
    expect(
      await getCustomer(
        fakeClient({ data: null, error: null }).client,
        'missing',
      ),
    ).toBeNull();
    const failing = fakeClient({ data: null, error: new Error('rls') }).client;
    await expect(deleteCustomer(failing, 'c1')).rejects.toThrow('rls');
    await expect(listCustomers(failing, {})).rejects.toThrow('rls');
  });
});

describe('quotations api', () => {
  it('lists newest first, filtered by status and customer', async () => {
    const { client, calls } = fakeClient({
      data: [
        {
          id: 'q1',
          number: 'QT-0001',
          status: 'draft',
          customer_snapshot: { name: 'Ramesh' },
          total_amount: '1234.5',
          updated_at: '2026-12-18',
        },
      ],
      error: null,
    });
    const page = await listQuotations(client, {
      status: 'draft',
      customerId: 'c1',
    });
    expect(page.items[0]).toEqual({
      id: 'q1',
      number: 'QT-0001',
      status: 'draft',
      customerName: 'Ramesh',
      total: 1234.5,
      updatedAt: '2026-12-18',
    });
    expect(called(calls, 'eq')).toEqual([
      ['status', 'draft'],
      ['customer_id', 'c1'],
    ]);
  });

  it('does not filter by status for "all"', async () => {
    const { client, calls } = fakeClient();
    await listQuotations(client, { status: 'all' });
    expect(called(calls, 'eq')).toHaveLength(0);
  });

  it('saves through the database function with the request id', async () => {
    const saved = { id: 'q1', number: 'QT-0001', status: 'completed' };
    const { client, calls } = fakeClient({ data: saved, error: null });
    const result = await saveQuotation(
      client,
      sampleQuotation(),
      'completed',
      'req-1',
    );
    expect(result).toBe(saved);
    const [fn, args] = called(calls, 'rpc')[0] as [
      string,
      { p: { client_request_id: string; status: string } },
    ];
    expect(fn).toBe('save_quotation');
    expect(args.p).toMatchObject({
      client_request_id: 'req-1',
      status: 'completed',
    });
  });

  it('raises a failed save instead of hiding it', async () => {
    const { client } = fakeClient({ data: null, error: new Error('overflow') });
    await expect(
      saveQuotation(client, sampleQuotation(), 'draft', 'req-2'),
    ).rejects.toThrow('overflow');
  });

  it('returns null for a missing quotation and deletes by id', async () => {
    expect(
      await getQuotation(fakeClient({ data: null, error: null }).client, 'x'),
    ).toBeNull();
    const { client, calls } = fakeClient({ data: null, error: null });
    await deleteQuotation(client, 'q1');
    expect(called(calls, 'delete')).toHaveLength(1);
    expect(called(calls, 'eq')[0]).toEqual(['id', 'q1']);
  });
});
