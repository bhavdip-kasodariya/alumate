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
import { validateEmail } from '../validation';

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const requestPasswordReset = useAuthStore(s => s.requestPasswordReset);

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const emailError = submitted ? validateEmail(email) : undefined;

  const onSubmit = async () => {
    setSubmitted(true);
    setServerError(null);
    if (validateEmail(email)) {
      return;
    }
    setBusy(true);
    const result = await requestPasswordReset(email);
    setBusy(false);
    if (result.ok) {
      setSent(true); // same message whether or not the account exists (no account probing)
    } else {
      setServerError(t(result.error));
    }
  };

  return (
    <AuthLayout
      title={t('auth.forgotTitle')}
      subtitle={t('auth.forgotSubtitle')}
    >
      <ConfigWarning />
      <AppFormField
        label={t('auth.email')}
        error={emailError ? t(emailError) : undefined}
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
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          hasError={Boolean(emailError)}
          editable={!busy}
          accessibilityLabel={t('auth.email')}
        />
      </AppFormField>

      {serverError ? (
        <FormMessage kind="error">{serverError}</FormMessage>
      ) : null}
      {sent ? (
        <FormMessage kind="success">{t('auth.resetSent')}</FormMessage>
      ) : null}

      <AppButton
        title={t('auth.sendResetLink')}
        onPress={onSubmit}
        loading={busy}
        fullWidth
      />
      <AppButton
        title={t('auth.backToLogin')}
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
