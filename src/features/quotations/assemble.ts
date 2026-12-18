import type { CategoryConfig } from '@/core/configuration';
import {
  buildGroups,
  type BuildGroupsResult,
  type CustomerSnapshot,
  type PdfLanguage,
  type Quotation,
} from '@/core/quotation';
import type { Profile } from '@/features/settings/profileApi';
import type { CalcItem } from '@/store/calculatorStore';

/** What the user chooses while preparing a quotation (everything else comes from the calculation). */
export interface QuotationMeta {
  /** Set when editing a saved draft. */
  id: string | null;
  number: string | null;
  customerId: string | null;
  customer: CustomerSnapshot;
  notes: string;
  terms: string;
  pdfLanguage: PdfLanguage;
}

export const EMPTY_CUSTOMER: CustomerSnapshot = {
  name: '',
  phone: '',
  email: '',
  address: '',
};

export type AssembleResult =
  | { ok: true; quotation: Quotation }
  | {
      ok: false;
      reason: Extract<BuildGroupsResult, { ok: false }>['reason'];
      categoryKey?: string;
    };

/** Business details copied into the quotation so the PDF never depends on today's settings. */
export const businessSnapshot = (profile: Profile | null) => ({
  name: profile?.businessName ?? '',
  address: profile?.businessAddress ?? '',
  phone: profile?.businessPhone ?? '',
  email: profile?.businessEmail ?? '',
});

/**
 * Price the working items with the user's current rates and wrap them with the customer, business
 * snapshot and terms. Nothing is stored here; saving happens through the database function.
 */
export function assembleQuotation(
  categories: CategoryConfig[],
  itemsByCategory: Record<string, CalcItem[]>,
  meta: QuotationMeta,
  profile: Profile | null,
): AssembleResult {
  const built = buildGroups(categories, itemsByCategory);
  if (!built.ok) {
    return built;
  }
  return {
    ok: true,
    quotation: {
      id: meta.id,
      number: meta.number,
      status: 'draft',
      customerId: meta.customerId,
      customer: meta.customer,
      business: businessSnapshot(profile),
      terms: meta.terms,
      notes: meta.notes,
      pdfLanguage: meta.pdfLanguage,
      groups: built.groups,
      total: built.total,
      createdAt: null,
      completedAt: null,
    },
  };
}

let counter = 0;
const nextItemId = () => `item-${Date.now().toString(36)}-${(counter += 1)}`;

/**
 * Turn a saved quotation back into editable items. Returns null if a category or design it used no
 * longer exists (such a quotation can still be viewed and printed, just not edited).
 */
export function restoreItems(
  quotation: Quotation,
  categories: CategoryConfig[],
): Record<string, CalcItem[]> | null {
  const result: Record<string, CalcItem[]> = {};
  for (const group of quotation.groups) {
    const category = categories.find(
      c => c.key === group.categoryKey || c.id === group.categoryId,
    );
    if (!category) {
      return null;
    }
    const items: CalcItem[] = [];
    for (const item of group.items) {
      const design = category.designs.find(d => d.key === item.designKey);
      if (!design) {
        return null;
      }
      items.push({
        id: nextItemId(),
        designKey: design.key,
        blockIndex: design.blockIndex,
        length: item.length,
        height: item.height,
        qty: item.qty,
      });
    }
    result[category.key] = items;
  }
  return result;
}
