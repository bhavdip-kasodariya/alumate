/** Map Supabase auth errors to translated, user-friendly message keys (never show raw server text). */
export type AuthMessageKey =
  | 'errors.network'
  | 'errors.generic'
  | 'auth.errors.invalidCredentials'
  | 'auth.errors.emailNotConfirmed'
  | 'auth.errors.userExists'
  | 'auth.errors.weakPassword'
  | 'auth.errors.samePassword'
  | 'auth.errors.rateLimited'
  | 'errors.configMissingTitle';

interface SupabaseLikeError {
  code?: string;
  name?: string;
  status?: number;
  message?: string;
}

export function authErrorKey(error: unknown): AuthMessageKey {
  const e = (error ?? {}) as SupabaseLikeError;
  if (
    e.name === 'AuthRetryableFetchError' ||
    e.status === 0 ||
    /network request failed|failed to fetch/i.test(e.message ?? '')
  ) {
    return 'errors.network';
  }
  switch (e.code) {
    case 'invalid_credentials':
      return 'auth.errors.invalidCredentials';
    case 'email_not_confirmed':
      return 'auth.errors.emailNotConfirmed';
    case 'user_already_exists':
    case 'email_exists':
      return 'auth.errors.userExists';
    case 'weak_password':
      return 'auth.errors.weakPassword';
    case 'same_password':
      return 'auth.errors.samePassword';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'auth.errors.rateLimited';
    default:
      return 'errors.generic';
  }
}
