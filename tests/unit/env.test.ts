import { readEnv } from '@/config/env';

describe('readEnv', () => {
  it('accepts a valid configuration and trims a trailing slash', () => {
    const result = readEnv({
      SUPABASE_URL: 'https://abc.supabase.co/',
      SUPABASE_ANON_KEY: 'key',
    });
    expect(result).toEqual({
      ok: true,
      env: { supabaseUrl: 'https://abc.supabase.co', supabaseAnonKey: 'key' },
    });
  });
  it('reports missing variables by name only', () => {
    expect(readEnv({})).toEqual({
      ok: false,
      missing: ['SUPABASE_URL', 'SUPABASE_ANON_KEY'],
    });
    expect(readEnv({ SUPABASE_URL: 'https://abc.supabase.co' })).toEqual({
      ok: false,
      missing: ['SUPABASE_ANON_KEY'],
    });
  });
  it('rejects non-https and malformed URLs', () => {
    expect(
      readEnv({
        SUPABASE_URL: 'http://abc.supabase.co',
        SUPABASE_ANON_KEY: 'k',
      }).ok,
    ).toBe(false);
    expect(
      readEnv({ SUPABASE_URL: 'not a url', SUPABASE_ANON_KEY: 'k' }).ok,
    ).toBe(false);
  });
});
