import type { CategoryConfig } from '@/core/configuration';
import { buildGroups, type Quotation } from '@/core/quotation';
import type { CalcItem } from '@/store/calculatorStore';
import { seededCategories } from './categories';

export const categories = seededCategories();

export const item = (
  blockIndex: number,
  n: number,
  over: Partial<CalcItem> = {},
): CalcItem => ({
  id: `i${blockIndex}-${n}`,
  designKey: `design_${blockIndex}`,
  blockIndex,
  length: 48,
  height: 60,
  qty: 1,
  ...over,
});

/** One item for every design of a category. */
export const itemsFor = (cat: CategoryConfig): CalcItem[] =>
  cat.designs.map((d, n) => item(d.blockIndex, n));

/** A complete saved-looking quotation across the first two categories. */
export function sampleQuotation(over: Partial<Quotation> = {}): Quotation {
  const built = buildGroups(categories, {
    [categories[0].key]: itemsFor(categories[0]),
    [categories[1].key]: itemsFor(categories[1]),
  });
  if (!built.ok) {
    throw new Error('sample quotation failed to build');
  }
  return {
    id: 'q-1',
    number: 'QT-0001',
    status: 'completed',
    customerId: 'c-1',
    customer: {
      name: 'Ramesh Patel',
      phone: '98250 12345',
      email: 'r@example.com',
      address: '12, Market Road\nSurat',
    },
    business: {
      name: 'Shree Aluminium',
      address: 'GIDC, Surat',
      phone: '99090 00000',
      email: 'shop@example.com',
    },
    terms: '50% advance.\nBalance on delivery.',
    notes: 'Handle with care',
    pdfLanguage: 'en',
    groups: built.groups,
    total: built.total,
    createdAt: '2026-12-18T10:00:00Z',
    completedAt: '2026-12-18T10:05:00Z',
    ...over,
  };
}
