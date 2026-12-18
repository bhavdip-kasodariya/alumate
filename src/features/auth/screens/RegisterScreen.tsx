import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton } from '@/components/common';
import { AppFormField, AppTextInput } from '@/components/forms';
import { useAuthStore } from '@/store/authStore';
import { spacing } from '@/theme/spacing';
import { AuthLayout } from '../components/AuthLayout';
import { ConfigWarning } from '../components/ConfigWarning';
import { FormMessage } from '../components/FormMessage';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
} from '../validation';

export function RegisterScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const signUp = useAuthStore(s => s.signUp);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState(false);

  const errors = submitted
    ? {
        email: validateEmail(email),
        password: validatePassword(password),
        confirmation: validatePasswordConfirmation(password, confirmation),
      }
    : {};

  const onSubmit = async () => {
    setSubmitted(true);
    setServerError(null);
    if (
      validateEmail(email) ||
      validatePassword(password) ||
      validatePasswordConfirmation(password, confirmation)
    ) {
      return;
    }
    setBusy(true);
    const result = await signUp(email, password);
    setBusy(false);
    if (!result.ok) {
      setServerError(t(result.error));
    } else if (result.needsEmailConfirmation) {
      setConfirmEmail(true);
    }
    // With a session the auth listener signs the user in; defaults are created by the database.
  };

  return (
    <AuthLayout
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
    >
      <ConfigWarning />
      <AppFormField
        label={t('auth.email')}
        error={errors.email ? t(errors.email) : undefined}
        required
      >
        <AppTextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          hasError={Boolean(errors.email)}
          editable={!busy}
          accessibilityLabel={t('auth.email')}
        />
      </AppFormField>
      <AppFormField
        label={t('auth.password')}
        error={errors.password ? t(errors.password) : undefined}
        required
      >
        <AppTextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          hasError={Boolean(errors.password)}
          editable={!busy}
          accessibilityLabel={t('auth.password')}
        />
      </AppFormField>
      <AppFormField
        label={t('auth.confirmPassword')}
        error={errors.confirmation ? t(errors.confirmation) : undefined}
        required
      >
        <AppTextInput
          value={confirmation}
          onChangeText={setConfirmation}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          hasError={Boolean(errors.confirmation)}
          editable={!busy}
          accessibilityLabel={t('auth.confirmPassword')}
        />
      </AppFormField>

      {serverError ? (
        <FormMessage kind="error">{serverError}</FormMessage>
      ) : null}
      {confirmEmail ? (
        <FormMessage kind="success">{t('auth.confirmEmail')}</FormMessage>
      ) : null}

      <AppButton
        title={t('auth.register')}
        onPress={onSubmit}
        loading={busy}
        disabled={confirmEmail}
        fullWidth
      />
      <AppButton
        title={t('auth.haveAccount') + ' ' + t('auth.login')}
        variant="ghost"
        onPress={() => navigation.goBack()}
        disabled={busy}
        fullWidth
        style={styles.gap}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.md },
});
