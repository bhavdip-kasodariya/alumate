import { create } from 'zustand';
import type { Quotation } from '@/core/quotation';
import {
  EMPTY_CUSTOMER,
  type QuotationMeta,
} from '@/features/quotations/assemble';
import type { PdfLanguage } from '@/core/quotation';

/** Random id that makes a "Save" idempotent: the same id never creates two quotations. */
function newRequestId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(
    16,
    20,
  )}-${h.slice(20)}`;
}

interface DraftState extends QuotationMeta {
  /** Identifies this editing session for duplicate-submission protection. */
  clientRequestId: string;
  startNew: (defaults: { terms: string; pdfLanguage: PdfLanguage }) => void;
  startFrom: (q: Quotation, keepIdentity: boolean) => void;
  setCustomer: (
    customerId: string | null,
    customer: QuotationMeta['customer'],
  ) => void;
  setNotes: (notes: string) => void;
  setTerms: (terms: string) => void;
  setPdfLanguage: (language: PdfLanguage) => void;
  /** After a successful save a new request id is needed for the next, separate save. */
  markSaved: (id: string, number: string) => void;
  reset: () => void;
}

const blank = (): Omit<
  DraftState,
  | 'startNew'
  | 'startFrom'
  | 'setCustomer'
  | 'setNotes'
  | 'setTerms'
  | 'setPdfLanguage'
  | 'markSaved'
  | 'reset'
> => ({
  id: null,
  number: null,
  customerId: null,
  customer: EMPTY_CUSTOMER,
  notes: '',
  terms: '',
  pdfLanguage: 'en',
  clientRequestId: newRequestId(),
});

export const useQuotationDraftStore = create<DraftState>()(set => ({
  ...blank(),
  startNew: ({ terms, pdfLanguage }) => set({ ...blank(), terms, pdfLanguage }),
  // keepIdentity = editing the same draft; false = a duplicate (a brand-new quotation).
  startFrom: (q, keepIdentity) =>
    set({
      ...blank(),
      id: keepIdentity ? q.id : null,
      number: keepIdentity ? q.number : null,
      customerId: q.customerId,
      customer: q.customer,
      notes: q.notes,
      terms: q.terms,
      pdfLanguage: q.pdfLanguage,
    }),
  setCustomer: (customerId, customer) => set({ customerId, customer }),
  setNotes: notes => set({ notes }),
  setTerms: terms => set({ terms }),
  setPdfLanguage: pdfLanguage => set({ pdfLanguage }),
  markSaved: (id, number) =>
    set({ id, number, clientRequestId: newRequestId() }),
  reset: () => set(blank()),
}));
