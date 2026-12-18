/** Form validation for the auth screens. Returns an i18n key, or undefined when the value is valid. */
export type AuthErrorKey =
  | 'validation.required'
  | 'validation.invalidEmail'
  | 'validation.passwordTooShort'
  | 'validation.passwordsDoNotMatch';

export const MIN_PASSWORD_LENGTH = 8;

// Deliberately simple: one "@", no spaces, a dot in the domain. The server is the real check.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): AuthErrorKey | undefined {
  const email = value.trim();
  if (!email) {
    return 'validation.required';
  }
  return EMAIL.test(email) ? undefined : 'validation.invalidEmail';
}

export function validatePassword(value: string): AuthErrorKey | undefined {
  if (!value) {
    return 'validation.required';
  }
  return value.length >= MIN_PASSWORD_LENGTH
    ? undefined
    : 'validation.passwordTooShort';
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): AuthErrorKey | undefined {
  if (!confirmation) {
    return 'validation.required';
  }
  return password === confirmation
    ? undefined
    : 'validation.passwordsDoNotMatch';
}
