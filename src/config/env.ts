import Config, { NativeConfig } from 'react-native-config';

export interface AppEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export type EnvResult =
  | { ok: true; env: AppEnv }
  | { ok: false; missing: string[] };

/**
 * Validates the values injected from `.env` by react-native-config.
 * Returns the names of missing/invalid variables (never their values) so the
 * app can show a clear configuration error instead of crashing.
 */
export function readEnv(raw: NativeConfig = Config): EnvResult {
  const missing: string[] = [];
  const url = raw.SUPABASE_URL?.trim();
  const key = raw.SUPABASE_ANON_KEY?.trim();

  if (!url || !/^https:\/\/[^\s/]+$/.test(url.replace(/\/+$/, ''))) {
    missing.push('SUPABASE_URL');
  }
  if (!key) {
    missing.push('SUPABASE_ANON_KEY');
  }
  if (missing.length > 0 || !url || !key) {
    return { ok: false, missing };
  }
  return {
    ok: true,
    env: { supabaseUrl: url.replace(/\/+$/, ''), supabaseAnonKey: key },
  };
}

export const envResult = readEnv();
