import type {
  BusinessSnapshot,
  CustomerSnapshot,
  PdfLanguage,
  Quotation,
  QuotationGroup,
  QuotationItem,
  QuotationStatus,
} from './types';

/** JSON sent to the save_quotation database function (snake_case, as the tables are). */
export interface SavePayload {
  id?: string;
  client_request_id: string;
  status: QuotationStatus;
  customer_id: string | null;
  customer_snapshot: CustomerSnapshot;
  business_snapshot: BusinessSnapshot;
  terms: string;
  notes: string;
  pdf_language: PdfLanguage;
  total_amount: number;
  groups: Array<{
    category_id: string | null;
    category_snapshot: { key: string; name: string; name_gu: string | null };
    rule_key: string;
    rule_version: number;
    parameters: Record<string, number>;
    results: QuotationGroup['results'];
    billing_sqft: number;
    rate: number | null;
    amount: number;
    items: Array<{
      design_snapshot: {
        key: string;
        name: string;
        name_gu: string | null;
        illustration: Record<string, unknown>;
      };
      block_index: number;
      sheet_row: number;
      length: number;
      height: number;
      qty: number;
    }>;
  }>;
}

export function toSavePayload(
  q: Quotation,
  status: QuotationStatus,
  clientRequestId: string,
): SavePayload {
  return {
    ...(q.id ? { id: q.id } : {}),
    client_request_id: clientRequestId,
    status,
    customer_id: q.customerId,
    customer_snapshot: q.customer,
    business_snapshot: q.business,
    terms: q.terms,
    notes: q.notes,
    pdf_language: q.pdfLanguage,
    total_amount: q.total,
    groups: q.groups.map(g => ({
      category_id: g.categoryId,
      category_snapshot: {
        key: g.categoryKey,
        name: g.categoryName,
        name_gu: g.categoryNameGu,
      },
      rule_key: g.ruleKey,
      rule_version: g.ruleVersion,
      parameters: g.parameters,
      results: g.results,
      billing_sqft: g.billingSqft,
      rate: g.rate,
      amount: g.amount,
      items: g.items.map(i => ({
        design_snapshot: {
          key: i.designKey,
          name: i.designName,
          name_gu: i.designNameGu,
          illustration: i.illustration,
        },
        block_index: i.blockIndex,
        sheet_row: i.sheetRow,
        length: i.length,
        height: i.height,
        qty: i.qty,
      })),
    })),
  };
}

/** Row shapes as returned by Supabase (numeric columns can arrive as strings). */
export interface QuotationRow {
  id: string;
  number: string;
  status: QuotationStatus;
  customer_id: string | null;
  customer_snapshot: Partial<CustomerSnapshot> | null;
  business_snapshot: Partial<BusinessSnapshot> | null;
  terms: string;
  notes: string;
  pdf_language: PdfLanguage;
  total_amount: number | string;
  created_at: string;
  completed_at: string | null;
  quotation_groups?: GroupRow[];
}
interface GroupRow {
  position: number;
  category_id: string | null;
  category_snapshot: { key: string; name: string; name_gu: string | null };
  rule_key: string;
  rule_version: number;
  parameters: Record<string, number>;
  results: QuotationGroup['results'];
  billing_sqft: number | string;
  rate: number | string | null;
  amount: number | string;
  quotation_items?: ItemRow[];
}
interface ItemRow {
  position: number;
  design_snapshot: {
    key: string;
    name: string;
    name_gu: string | null;
    illustration: Record<string, unknown>;
  };
  block_index: number;
  sheet_row: number;
  length: number | string;
  height: number | string;
  qty: number;
}

const num = (v: number | string): number =>
  typeof v === 'number' ? v : Number(v);

export function fromQuotationRow(row: QuotationRow): Quotation {
  const groups: QuotationGroup[] = [...(row.quotation_groups ?? [])]
    .sort((a, b) => a.position - b.position)
    .map(g => ({
      categoryId: g.category_id,
      categoryKey: g.category_snapshot.key,
      categoryName: g.category_snapshot.name,
      categoryNameGu: g.category_snapshot.name_gu,
      ruleKey: g.rule_key,
      ruleVersion: g.rule_version,
      parameters: g.parameters,
      results: g.results,
      billingSqft: num(g.billing_sqft),
      rate: g.rate === null ? null : num(g.rate),
      amount: num(g.amount),
      items: [...(g.quotation_items ?? [])]
        .sort((a, b) => a.position - b.position)
        .map(
          (i): QuotationItem => ({
            designKey: i.design_snapshot.key,
            designName: i.design_snapshot.name,
            designNameGu: i.design_snapshot.name_gu,
            illustration: i.design_snapshot.illustration ?? {},
            blockIndex: i.block_index,
            sheetRow: i.sheet_row,
            length: num(i.length),
            height: num(i.height),
            qty: i.qty,
          }),
        ),
    }));
  const customer = row.customer_snapshot ?? {};
  const business = row.business_snapshot ?? {};
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    customerId: row.customer_id,
    customer: {
      name: customer.name ?? '',
      phone: customer.phone ?? '',
      email: customer.email ?? '',
      address: customer.address ?? '',
    },
    business: {
      name: business.name ?? '',
      address: business.address ?? '',
      phone: business.phone ?? '',
      email: business.email ?? '',
    },
    terms: row.terms,
    notes: row.notes,
    pdfLanguage: row.pdf_language,
    groups,
    total: num(row.total_amount),
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}
