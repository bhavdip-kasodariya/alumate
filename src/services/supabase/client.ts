import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { envResult } from '@/config/env';
import { supabaseAuthStorage } from '@/services/storage/secureStorage';

export class ConfigError extends Error {
  constructor(public readonly missing: string[]) {
    super(`Missing or invalid configuration: ${missing.join(', ')}`);
    this.name = 'ConfigError';
  }
}

export const isSupabaseConfigured = envResult.ok;
export const missingConfig = envResult.ok ? [] : envResult.missing;

let client: SupabaseClient | null = null;

/**
 * Lazily creates the single Supabase client. Only the public anon key is ever
 * used on the device; access control is enforced by Row Level Security.
 */
export function getSupabase(): SupabaseClient {
  if (!envResult.ok) {
    throw new ConfigError(envResult.missing);
  }
  if (!client) {
    client = createClient(
      envResult.env.supabaseUrl,
      envResult.env.supabaseAnonKey,
      {
        auth: {
          storage: supabaseAuthStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      },
    );
  }
  return client;
}
