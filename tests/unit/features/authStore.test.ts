import { useAuthStore } from '@/store/authStore';

const mockAuth = {
  signInWithPassword: jest.fn(),
  signUp: jest.fn(),
  resetPasswordForEmail: jest.fn(),
  signOut: jest.fn(),
  updateUser: jest.fn(),
};
let mockConfigured = true;

jest.mock('@/services/supabase/client', () => ({
  get isSupabaseConfigured() {
    return mockConfigured;
  },
  getSupabase: () => ({ auth: mockAuth }),
}));

beforeEach(() => {
  mockConfigured = true;
  Object.values(mockAuth).forEach(m => m.mockReset());
});

describe('authStore actions', () => {
  it('signs in with a trimmed email', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ error: null, data: {} });
    const r = await useAuthStore.getState().signIn(' a@b.co ', 'pw');
    expect(r).toEqual({ ok: true });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'a@b.co',
      password: 'pw',
    });
  });

  it('turns server errors into translation keys', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      error: { code: 'invalid_credentials', message: 'raw text' },
    });
    expect(await useAuthStore.getState().signIn('a@b.co', 'x')).toEqual({
      ok: false,
      error: 'auth.errors.invalidCredentials',
    });
  });

  it('reports network failures that throw', async () => {
    mockAuth.signInWithPassword.mockRejectedValue(
      new Error('Network request failed'),
    );
    expect(await useAuthStore.getState().signIn('a@b.co', 'x')).toEqual({
      ok: false,
      error: 'errors.network',
    });
  });

  it('signUp tells the screen when e-mail confirmation is needed', async () => {
    mockAuth.signUp.mockResolvedValue({
      error: null,
      data: { session: null },
    });
    expect(await useAuthStore.getState().signUp('a@b.co', 'password1')).toEqual(
      { ok: true, needsEmailConfirmation: true },
    );
    mockAuth.signUp.mockResolvedValue({
      error: null,
      data: { session: { access_token: 't' } },
    });
    expect(await useAuthStore.getState().signUp('a@b.co', 'password1')).toEqual(
      { ok: true, needsEmailConfirmation: false },
    );
  });

  it('password reset and sign out succeed or fail cleanly', async () => {
    mockAuth.resetPasswordForEmail.mockResolvedValue({ error: null });
    mockAuth.signOut.mockResolvedValue({ error: null });
    expect(
      await useAuthStore.getState().requestPasswordReset('a@b.co'),
    ).toEqual({ ok: true });
    expect(await useAuthStore.getState().signOut()).toEqual({ ok: true });
    mockAuth.signOut.mockResolvedValue({ error: { code: 'x' } });
    expect((await useAuthStore.getState().signOut()).ok).toBe(false);
  });

  it('does not call Supabase when it is not mockConfigured', async () => {
    mockConfigured = false;
    expect(await useAuthStore.getState().signIn('a@b.co', 'x')).toEqual({
      ok: false,
      error: 'errors.configMissingTitle',
    });
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });
});

describe('authStore.changePassword', () => {
  const signedIn = () =>
    useAuthStore.setState({
      status: 'signedIn',
      session: { user: { email: 'a@b.co' } } as never,
    });
  afterEach(() =>
    useAuthStore.setState({ status: 'signedOut', session: null }),
  );

  it('checks the current password, then sets the new one', async () => {
    signedIn();
    mockAuth.signInWithPassword.mockResolvedValue({ error: null, data: {} });
    mockAuth.updateUser.mockResolvedValue({ error: null, data: {} });
    expect(
      await useAuthStore.getState().changePassword('old', 'newpass12'),
    ).toEqual({ ok: true });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'a@b.co',
      password: 'old',
    });
    expect(mockAuth.updateUser).toHaveBeenCalledWith({ password: 'newpass12' });
  });

  it('does not change anything when the current password is wrong', async () => {
    signedIn();
    mockAuth.signInWithPassword.mockResolvedValue({
      error: { code: 'invalid_credentials' },
    });
    expect(
      await useAuthStore.getState().changePassword('bad', 'newpass12'),
    ).toEqual({ ok: false, error: 'auth.errors.invalidCredentials' });
    expect(mockAuth.updateUser).not.toHaveBeenCalled();
  });

  it('maps a rejected new password to a friendly message', async () => {
    signedIn();
    mockAuth.signInWithPassword.mockResolvedValue({ error: null, data: {} });
    mockAuth.updateUser.mockResolvedValue({ error: { code: 'same_password' } });
    expect(await useAuthStore.getState().changePassword('old', 'old')).toEqual({
      ok: false,
      error: 'auth.errors.samePassword',
    });
    mockAuth.updateUser.mockResolvedValue({ error: { code: 'weak_password' } });
    expect(await useAuthStore.getState().changePassword('old', 'abc')).toEqual({
      ok: false,
      error: 'auth.errors.weakPassword',
    });
  });

  it('refuses when nobody is signed in', async () => {
    expect(await useAuthStore.getState().changePassword('a', 'b')).toEqual({
      ok: false,
      error: 'errors.generic',
    });
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });
});
