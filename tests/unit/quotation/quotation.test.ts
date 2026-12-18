import { calculateCategory } from '@/core/configuration';
import {
  buildGroups,
  fromQuotationRow,
  toSavePayload,
  type QuotationRow,
  type SavePayload,
} from '@/core/quotation';
import {
  assembleQuotation,
  restoreItems,
} from '@/features/quotations/assemble';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { blockLimit } from '@/core/calculation';
import {
  categories,
  item,
  itemsFor,
  sampleQuotation,
} from '../../support/quotations';

type WireItem = SavePayload['groups'][number]['items'][number];
type WireGroup = SavePayload['groups'][number];

describe('buildGroups', () => {
  it.each(categories.map(c => [c.key, c] as const))(
    '%s: the group amount is exactly the engine result and the total is the plain sum',
    (_k, cat) => {
      const built = buildGroups(categories, { [cat.key]: itemsFor(cat) });
      expect(built.ok).toBe(true);
      if (!built.ok) {
        return;
      }
      const calc = calculateCategory(cat, itemsFor(cat));
      expect(built.groups).toHaveLength(1);
      expect(built.groups[0].amount).toBe(calc.amount);
      expect(built.total).toBe(calc.amount); // no extra rounding
      expect(built.groups[0].ruleKey).toBe(cat.rule.key);
      expect(built.groups[0].parameters).toEqual(cat.rates);
      expect(built.groups[0].items.every(i => i.sheetRow > 0)).toBe(true);
    },
  );

  it('sums several categories, one group each, in category order', () => {
    const q = sampleQuotation();
    expect(q.groups.map(g => g.categoryKey)).toEqual([
      categories[0].key,
      categories[1].key,
    ]);
    expect(q.total).toBe(q.groups[0].amount + q.groups[1].amount);
  });

  it('refuses an empty quotation and one with overflow items', () => {
    expect(buildGroups(categories, {})).toEqual({ ok: false, reason: 'empty' });
    const cat = categories[0];
    const over = Array.from({ length: blockLimit(cat.rule, 0) + 1 }, (_, n) =>
      item(0, n),
    );
    const r = buildGroups(categories, { [cat.key]: over });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toBe('overflow');
    }
  });

  it('refuses a design that no longer exists', () => {
    const cat = categories[0];
    const r = buildGroups(categories, {
      [cat.key]: [item(0, 0, { designKey: 'gone' })],
    });
    expect(r).toMatchObject({ ok: false, reason: 'unknownDesign' });
  });
});

describe('saved quotations are frozen', () => {
  it('keeps the original amounts when rates change afterwards', () => {
    const saved = sampleQuotation();
    const before = JSON.stringify(saved);
    // The user raises every rate by 50%: new calculations change, the saved snapshot must not.
    const changed = categories.map(c => ({
      ...c,
      rates: Object.fromEntries(
        Object.entries(c.rates).map(([k, v]) => [k, v * 1.5]),
      ),
    }));
    const fresh = buildGroups(changed, {
      [changed[0].key]: itemsFor(changed[0]),
    });
    expect(fresh.ok && fresh.total).not.toBe(saved.groups[0].amount);
    expect(JSON.stringify(saved)).toBe(before);
    expect(saved.groups[0].parameters).toEqual(categories[0].rates);
  });
});

describe('save payload and database round trip', () => {
  it('survives the payload -> database row -> quotation conversion unchanged', () => {
    const q = sampleQuotation();
    const payload = toSavePayload(q, 'completed', 'req-1');
    // Simulate what the database returns: numeric columns arrive as strings, JSON as parsed JSON.
    const wire = JSON.parse(JSON.stringify(payload));
    const row: QuotationRow = {
      id: 'q-1',
      number: 'QT-0001',
      status: 'completed',
      customer_id: wire.customer_id,
      customer_snapshot: wire.customer_snapshot,
      business_snapshot: wire.business_snapshot,
      terms: wire.terms,
      notes: wire.notes,
      pdf_language: wire.pdf_language,
      total_amount: String(wire.total_amount),
      created_at: q.createdAt as string,
      completed_at: q.completedAt,
      quotation_groups: wire.groups.map((g: WireGroup, gi: number) => ({
        position: gi,
        category_id: g.category_id,
        category_snapshot: g.category_snapshot,
        rule_key: g.rule_key,
        rule_version: g.rule_version,
        parameters: g.parameters,
        results: g.results,
        billing_sqft: String(g.billing_sqft),
        rate: g.rate === null ? null : String(g.rate),
        amount: String(g.amount),
        quotation_items: g.items.map((i: WireItem, ii: number) => ({
          position: ii,
          design_snapshot: i.design_snapshot,
          block_index: i.block_index,
          sheet_row: i.sheet_row,
          length: String(i.length),
          height: String(i.height),
          qty: i.qty,
        })),
      })),
    };
    // JSON stores -0 as 0 (numerically equal), so compare the JSON forms.
    expect(JSON.parse(JSON.stringify(fromQuotationRow(row)))).toEqual(
      JSON.parse(JSON.stringify(q)),
    );
  });

  it('keeps every digit of an amount through JSON (no hidden rounding)', () => {
    const q = sampleQuotation();
    q.groups[0].amount = 100.00499999;
    q.total = 100.00499999;
    const wire = JSON.parse(JSON.stringify(toSavePayload(q, 'draft', 'r')));
    expect(wire.groups[0].amount).toBe(100.00499999);
    expect(wire.total_amount).toBe(100.00499999);
  });

  it('sends the quotation id only when editing', () => {
    expect(
      'id' in toSavePayload(sampleQuotation({ id: null }), 'draft', 'r'),
    ).toBe(false);
    expect(toSavePayload(sampleQuotation(), 'draft', 'r').id).toBe('q-1');
  });
});

describe('assembleQuotation and restoreItems', () => {
  const meta = {
    id: null,
    number: null,
    customerId: 'c-1',
    customer: { name: 'A', phone: '', email: '', address: '' },
    notes: '',
    terms: 'T',
    pdfLanguage: 'gu' as const,
  };
  const profile = {
    fullName: '',
    businessName: 'Biz',
    businessAddress: 'Addr',
    businessPhone: '1',
    businessEmail: 'b@x.y',
    quotationPrefix: 'QT',
    quotationTerms: 'Default',
    logoData: '',
  };

  it('copies the business and customer into the quotation as a snapshot', () => {
    const r = assembleQuotation(
      categories,
      { [categories[0].key]: itemsFor(categories[0]) },
      meta,
      profile,
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.quotation.business).toEqual({
        name: 'Biz',
        address: 'Addr',
        phone: '1',
        email: 'b@x.y',
      });
      expect(r.quotation.pdfLanguage).toBe('gu');
      expect(r.quotation.status).toBe('draft');
    }
  });

  it('turns a saved quotation back into items and detects missing designs', () => {
    const q = sampleQuotation();
    const restored = restoreItems(q, categories);
    expect(restored).not.toBeNull();
    expect(Object.keys(restored!)).toEqual([
      categories[0].key,
      categories[1].key,
    ]);
    expect(restored![categories[0].key][0]).toMatchObject({
      length: 48,
      height: 60,
      qty: 1,
    });
    const broken = {
      ...q,
      groups: [
        {
          ...q.groups[0],
          items: [{ ...q.groups[0].items[0], designKey: 'gone' }],
        },
      ],
    };
    expect(restoreItems(broken, categories)).toBeNull();
    expect(restoreItems(q, categories.slice(2))).toBeNull();
  });

  it('a duplicate becomes a brand-new draft; an edit keeps its identity', () => {
    const q = sampleQuotation();
    const s = useQuotationDraftStore.getState();
    s.startFrom(q, false);
    const dup = useQuotationDraftStore.getState();
    expect([dup.id, dup.number]).toEqual([null, null]);
    expect(dup.customer.name).toBe('Ramesh Patel');
    const firstRequest = dup.clientRequestId;
    s.startFrom(q, true);
    expect(useQuotationDraftStore.getState().id).toBe('q-1');
    expect(useQuotationDraftStore.getState().clientRequestId).not.toBe(
      firstRequest,
    );
  });

  it('uses a fresh request id after each successful save', () => {
    const s = useQuotationDraftStore.getState();
    s.reset();
    const a = useQuotationDraftStore.getState().clientRequestId;
    s.markSaved('id-1', 'QT-1');
    const b = useQuotationDraftStore.getState();
    expect(b.clientRequestId).not.toBe(a);
    expect(b.id).toBe('id-1');
    expect(a).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});

describe('buildGroups with a category that is no longer shown', () => {
  it('refuses instead of silently leaving the items out of the total', () => {
    const [first, second] = categories;
    const result = buildGroups([first], {
      [first.key]: itemsFor(first),
      [second.key]: itemsFor(second),
    });
    expect(result).toEqual({
      ok: false,
      reason: 'unavailable',
      categoryKey: second.key,
    });
  });

  it('ignores a hidden category that has no items', () => {
    const [first, second] = categories;
    const result = buildGroups([first], {
      [first.key]: itemsFor(first),
      [second.key]: [],
    });
    expect(result.ok).toBe(true);
  });
});
