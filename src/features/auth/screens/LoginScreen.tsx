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

export function LoginScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const signIn = useAuthStore(s => s.signIn);
  const enterDevPreview = useAuthStore(s => s.enterDevPreview);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailError = submitted ? validateEmail(email) : undefined;
  // Login only needs a non-empty password (the length rule applies when creating one).
  const passwordError =
    submitted && !password ? 'validation.required' : undefined;

  const onSubmit = async () => {
    setSubmitted(true);
    setServerError(null);
    if (validateEmail(email) || !password) {
      return;
    }
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      setServerError(t(result.error));
    }
    // On success the auth listener switches the navigator to the signed-in screens.
  };

  return (
    <AuthLayout title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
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
          returnKeyType="next"
          hasError={Boolean(emailError)}
          editable={!busy}
          accessibilityLabel={t('auth.email')}
        />
      </AppFormField>
      <AppFormField
        label={t('auth.password')}
        error={passwordError ? t(passwordError) : undefined}
        required
      >
        <AppTextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          hasError={Boolean(passwordError)}
          editable={!busy}
          accessibilityLabel={t('auth.password')}
        />
      </AppFormField>

      {serverError ? (
        <FormMessage kind="error">{serverError}</FormMessage>
      ) : null}

      <AppButton
        title={t('auth.login')}
        onPress={onSubmit}
        loading={busy}
        fullWidth
      />
      <AppButton
        title={t('auth.forgotPassword')}
        variant="ghost"
        onPress={() => navigation.navigate('ForgotPassword')}
        disabled={busy}
        fullWidth
        style={styles.gap}
      />
      <AppButton
        title={t('auth.noAccount') + ' ' + t('auth.register')}
        variant="outline"
        onPress={() => navigation.navigate('Register')}
        disabled={busy}
        fullWidth
        style={styles.gap}
      />
      {__DEV__ ? (
        <AppButton
          title={t('auth.devPreview')}
          variant="secondary"
          onPress={enterDevPreview}
          fullWidth
          style={styles.gap}
        />
      ) : null}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.md },
});
