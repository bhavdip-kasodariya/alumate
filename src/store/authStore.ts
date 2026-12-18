import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { authErrorKey, type AuthMessageKey } from '@/features/auth/authErrors';
import { getSupabase, isSupabaseConfigured } from '@/services/supabase/client';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

/** Result of an auth action. `error` is a translation key, safe to show to the user. */
export type AuthResult =
  | { ok: true; needsEmailConfirmation?: boolean }
  | { ok: false; error: AuthMessageKey };

interface AuthState {
  status: AuthStatus;
  session: Session | null;
  /** Development-only bypass so screens can be previewed before Phase 4 auth. */
  devPreview: boolean;
  enterDevPreview: () => void;
  /** Restores the stored session and subscribes to auth changes. Returns an unsubscribe. */
  initialize: () => () => void;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  requestPasswordReset: (email: string) => Promise<AuthResult>;
  /** Signed-in user changes their password. The current password is checked first. */
  changePassword: (current: string, next: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
}

/** Run a Supabase auth call and turn failures into a safe result. */
async function run(
  action: () => Promise<
    { error: unknown } | { error: null; [k: string]: unknown }
  >,
): Promise<AuthResult | { ok: true; data: unknown }> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: 'errors.configMissingTitle' };
  }
  try {
    const result = await action();
    return result.error
      ? { ok: false, error: authErrorKey(result.error) }
      : { ok: true, data: result };
  } catch (e) {
    return { ok: false, error: authErrorKey(e) };
  }
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'loading',
  session: null,
  devPreview: false,
  enterDevPreview: () => {
    if (__DEV__) {
      set({ devPreview: true });
    }
  },
  initialize: () => {
    if (!isSupabaseConfigured) {
      set({ status: 'signedOut' });
      return () => undefined;
    }
    const supabase = getSupabase();
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          set({
            session: data.session,
            status: data.session ? 'signedIn' : 'signedOut',
          });
        }
      })
      .catch(() => active && set({ status: 'signedOut' }));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, status: session ? 'signedIn' : 'signedOut' });
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  },
  signIn: async (email, password) => {
    const result = await run(() =>
      getSupabase().auth.signInWithPassword({ email: email.trim(), password }),
    );
    return result.ok ? { ok: true } : result;
  },
  signUp: async (email, password) => {
    const result = await run(() =>
      getSupabase().auth.signUp({ email: email.trim(), password }),
    );
    if (!result.ok) {
      return result;
    }
    // With "Confirm email" enabled on the project there is no session until the link is opened.
    // result.data is the whole Supabase response ({ data: { session, user }, error }).
    const response = (result as { data: { data: { session: Session | null } } })
      .data;
    return { ok: true, needsEmailConfirmation: !response.data.session };
  },
  requestPasswordReset: async email => {
    const result = await run(() =>
      getSupabase().auth.resetPasswordForEmail(email.trim()),
    );
    return result.ok ? { ok: true } : result;
  },
  changePassword: async (current, next) => {
    const email = get().session?.user.email;
    if (!email) {
      return { ok: false, error: 'errors.generic' };
    }
    // Re-check the current password so a phone left unlocked cannot silently change it.
    const verified = await run(() =>
      getSupabase().auth.signInWithPassword({ email, password: current }),
    );
    if (!verified.ok) {
      return verified;
    }
    const updated = await run(() =>
      getSupabase().auth.updateUser({ password: next }),
    );
    return updated.ok ? { ok: true } : updated;
  },
  signOut: async () => {
    if (get().devPreview) {
      set({ devPreview: false });
    }
    const result = await run(() => getSupabase().auth.signOut());
    return result.ok ? { ok: true } : result;
  },
}));

/** Navigation guards. Exactly one of the three is true at any time. */
export const useIsAuthLoading = () =>
  useAuthStore(s => s.status === 'loading' && !s.devPreview);
export const useIsSignedIn = () =>
  useAuthStore(s => s.status === 'signedIn' || s.devPreview);
export const useIsSignedOut = () =>
  useAuthStore(s => s.status === 'signedOut' && !s.devPreview);
