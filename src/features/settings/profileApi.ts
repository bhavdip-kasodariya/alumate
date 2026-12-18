import type { SupabaseClient } from '@supabase/supabase-js';

export interface Profile {
  fullName: string;
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  quotationPrefix: string;
  quotationTerms: string;
  /** Business logo as a small `data:image/png|jpeg;base64,...` string; empty when there is none. */
  logoData: string;
}

const COLUMNS =
  'full_name, business_name, business_address, business_phone, business_email, quotation_prefix, quotation_terms, logo_data';

interface Row {
  full_name: string;
  business_name: string;
  business_address: string;
  business_phone: string;
  business_email: string;
  quotation_prefix: string;
  quotation_terms: string;
  logo_data: string;
}

const fromRow = (r: Row): Profile => ({
  fullName: r.full_name,
  businessName: r.business_name,
  businessAddress: r.business_address,
  businessPhone: r.business_phone,
  businessEmail: r.business_email,
  quotationPrefix: r.quotation_prefix,
  quotationTerms: r.quotation_terms,
  logoData: r.logo_data ?? '',
});

export async function fetchProfile(client: SupabaseClient): Promise<Profile> {
  const { data, error } = await client
    .from('profiles')
    .select(COLUMNS)
    .single();
  if (error) {
    throw error;
  }
  return fromRow(data as Row);
}

export async function updateProfile(
  client: SupabaseClient,
  profile: Profile,
): Promise<Profile> {
  const { data: auth } = await client.auth.getSession();
  const id = auth.session?.user.id;
  if (!id) {
    throw new Error('not signed in');
  }
  const { data, error } = await client
    .from('profiles')
    .update({
      full_name: profile.fullName.trim(),
      business_name: profile.businessName.trim(),
      business_address: profile.businessAddress.trim(),
      business_phone: profile.businessPhone.trim(),
      business_email: profile.businessEmail.trim(),
      quotation_prefix: profile.quotationPrefix.trim(),
      quotation_terms: profile.quotationTerms.trim(),
      logo_data: profile.logoData,
    })
    .eq('id', id)
    .select(COLUMNS)
    .single();
  if (error) {
    throw error;
  }
  return fromRow(data as Row);
}
