import { authErrorKey } from '@/features/auth/authErrors';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
} from '@/features/auth/validation';

describe('auth validation', () => {
  it('validates email', () => {
    expect(validateEmail('')).toBe('validation.required');
    expect(validateEmail('   ')).toBe('validation.required');
    expect(validateEmail('no-at-sign')).toBe('validation.invalidEmail');
    expect(validateEmail('a@b')).toBe('validation.invalidEmail');
    expect(validateEmail(' user@example.com ')).toBeUndefined();
  });

  it('requires passwords of at least 8 characters', () => {
    expect(validatePassword('')).toBe('validation.required');
    expect(validatePassword('1234567')).toBe('validation.passwordTooShort');
    expect(validatePassword('12345678')).toBeUndefined();
  });

  it('checks the confirmation matches', () => {
    expect(validatePasswordConfirmation('abcdefgh', '')).toBe(
      'validation.required',
    );
    expect(validatePasswordConfirmation('abcdefgh', 'abcdefgx')).toBe(
      'validation.passwordsDoNotMatch',
    );
    expect(
      validatePasswordConfirmation('abcdefgh', 'abcdefgh'),
    ).toBeUndefined();
  });
});

describe('authErrorKey', () => {
  it.each([
    [{ code: 'invalid_credentials' }, 'auth.errors.invalidCredentials'],
    [{ code: 'email_not_confirmed' }, 'auth.errors.emailNotConfirmed'],
    [{ code: 'user_already_exists' }, 'auth.errors.userExists'],
    [{ code: 'email_exists' }, 'auth.errors.userExists'],
    [{ code: 'weak_password' }, 'auth.errors.weakPassword'],
    [{ code: 'over_request_rate_limit' }, 'auth.errors.rateLimited'],
    [{ name: 'AuthRetryableFetchError' }, 'errors.network'],
    [{ message: 'Network request failed' }, 'errors.network'],
    [{ code: 'something_new' }, 'errors.generic'],
    [null, 'errors.generic'],
  ])('maps %p to %s', (error, key) => {
    expect(authErrorKey(error)).toBe(key);
  });

  it('never leaks the raw server message', () => {
    expect(authErrorKey({ message: 'secret internal detail' })).toBe(
      'errors.generic',
    );
  });
});
