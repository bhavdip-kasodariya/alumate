import type { SupabaseClient } from '@supabase/supabase-js';
import { PAGE_SIZE, searchPattern } from '@/services/supabase/search';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export type CustomerInput = Omit<Customer, 'id'> & { id?: string };

const COLUMNS = 'id, name, phone, email, address, notes';

export interface CustomerPage {
  items: Customer[];
  hasMore: boolean;
}

/** One page of the user's customers, newest edits first; RLS limits rows to the signed-in user. */
export async function listCustomers(
  client: SupabaseClient,
  { search, offset = 0 }: { search?: string; offset?: number },
): Promise<CustomerPage> {
  let query = client
    .from('customers')
    .select(COLUMNS)
    .order('name', { ascending: true })
    .order('id', { ascending: true })
    .range(offset, offset + PAGE_SIZE); // one extra row tells us if there is another page
  const pattern = search ? searchPattern(search) : null;
  if (pattern) {
    query = query.or(`name.ilike.${pattern},phone.ilike.${pattern}`);
  }
  const { data, error } = await query;
  if (error) {
    throw error;
  }
  const rows = (data ?? []) as Customer[];
  return { items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}

export async function getCustomer(
  client: SupabaseClient,
  id: string,
): Promise<Customer | null> {
  const { data, error } = await client
    .from('customers')
    .select(COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return (data as Customer | null) ?? null;
}

/** Create (no id) or update a customer. user_id is filled by the database default policy check. */
export async function saveCustomer(
  client: SupabaseClient,
  input: CustomerInput,
): Promise<Customer> {
  const values = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    address: input.address.trim(),
    notes: input.notes.trim(),
  };
  if (input.id) {
    const { data, error } = await client
      .from('customers')
      .update(values)
      .eq('id', input.id)
      .select(COLUMNS)
      .single();
    if (error) {
      throw error;
    }
    return data as Customer;
  }
  const { data: auth } = await client.auth.getSession();
  const userId = auth.session?.user.id;
  if (!userId) {
    throw new Error('not signed in');
  }
  const { data, error } = await client
    .from('customers')
    .insert({ ...values, user_id: userId })
    .select(COLUMNS)
    .single();
  if (error) {
    throw error;
  }
  return data as Customer;
}

export async function deleteCustomer(
  client: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await client.from('customers').delete().eq('id', id);
  if (error) {
    throw error;
  }
}
