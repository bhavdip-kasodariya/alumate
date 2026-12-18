import type { SupabaseClient } from '@supabase/supabase-js';
import {
  fromQuotationRow,
  toSavePayload,
  type Quotation,
  type QuotationRow,
  type QuotationStatus,
} from '@/core/quotation';
import { PAGE_SIZE, searchPattern } from '@/services/supabase/search';

/** The lightweight row used in lists (no groups or items). */
export interface QuotationSummary {
  id: string;
  number: string;
  status: QuotationStatus;
  customerName: string;
  total: number;
  updatedAt: string;
}

interface SummaryRow {
  id: string;
  number: string;
  status: QuotationStatus;
  customer_snapshot: { name?: string } | null;
  total_amount: number | string;
  updated_at: string;
}

export interface QuotationPage {
  items: QuotationSummary[];
  hasMore: boolean;
}

export interface QuotationFilter {
  search?: string;
  status?: QuotationStatus | 'all';
  customerId?: string;
  offset?: number;
  limit?: number;
}

export async function listQuotations(
  client: SupabaseClient,
  {
    search,
    status = 'all',
    customerId,
    offset = 0,
    limit = PAGE_SIZE,
  }: QuotationFilter,
): Promise<QuotationPage> {
  let query = client
    .from('quotations')
    .select('id, number, status, customer_snapshot, total_amount, updated_at')
    .order('updated_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + limit); // one extra row tells us if there is another page
  if (status !== 'all') {
    query = query.eq('status', status);
  }
  if (customerId) {
    query = query.eq('customer_id', customerId);
  }
  const pattern = search ? searchPattern(search) : null;
  if (pattern) {
    query = query.or(
      `number.ilike.${pattern},customer_snapshot->>name.ilike.${pattern}`,
    );
  }
  const { data, error } = await query;
  if (error) {
    throw error;
  }
  const rows = (data ?? []) as SummaryRow[];
  return {
    items: rows.slice(0, limit).map(r => ({
      id: r.id,
      number: r.number,
      status: r.status,
      customerName: r.customer_snapshot?.name ?? '',
      total: Number(r.total_amount),
      updatedAt: r.updated_at,
    })),
    hasMore: rows.length > limit,
  };
}

/** A whole saved quotation with its groups and items. */
export async function getQuotation(
  client: SupabaseClient,
  id: string,
): Promise<Quotation | null> {
  const { data, error } = await client
    .from('quotations')
    .select(`*, quotation_groups (*, quotation_items (*))`)
    .eq('id', id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data ? fromQuotationRow(data as unknown as QuotationRow) : null;
}

export interface SaveResult {
  id: string;
  number: string;
  status: QuotationStatus;
}

/**
 * Save through the database function: header, groups and items in one transaction. Sending the
 * same clientRequestId again returns the quotation already saved (no duplicates on retry).
 */
export async function saveQuotation(
  client: SupabaseClient,
  quotation: Quotation,
  status: QuotationStatus,
  clientRequestId: string,
): Promise<SaveResult> {
  const { data, error } = await client.rpc('save_quotation', {
    p: toSavePayload(quotation, status, clientRequestId),
  });
  if (error) {
    throw error;
  }
  return data as SaveResult;
}

export async function deleteQuotation(
  client: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await client.from('quotations').delete().eq('id', id);
  if (error) {
    throw error;
  }
}
