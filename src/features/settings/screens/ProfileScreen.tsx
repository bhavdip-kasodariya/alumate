import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppAvatar,
  AppButton,
  AppCard,
  AppHeader,
  AppScreen,
  AppSection,
  AppText,
} from '@/components/common';
import { AppErrorState, AppSkeleton } from '@/components/feedback';
import { AppFormField, AppTextInput } from '@/components/forms';
import { FormMessage } from '@/features/auth/components/FormMessage';
import {
  validatePassword,
  validatePasswordConfirmation,
} from '@/features/auth/validation';
import type { AuthMessageKey } from '@/features/auth/authErrors';
import { useAuthStore } from '@/store/authStore';
import { useProfileStore } from '@/store/profileStore';
import { spacing } from '@/theme/spacing';

/**
 * The signed-in user's card, their name and (read-only) e-mail, and a way to change the password.
 * Same look as Settings: a card on top, then a titled card per task.
 */
export function ProfileScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const email = useAuthStore(s => s.session?.user.email) ?? '';
  const changePassword = useAuthStore(s => s.changePassword);
  const status = useProfileStore(s => s.status);
  const profile = useProfileStore(s => s.profile);
  const load = useProfileStore(s => s.load);
  const save = useProfileStore(s => s.save);

  const [name, setName] = useState<string | null>(null);
  const [nameResult, setNameResult] = useState<'saved' | 'failed' | null>(null);
  const [savingName, setSavingName] = useState(false);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [changing, setChanging] = useState(false);
  const [passwordResult, setPasswordResult] = useState<
    { ok: true } | { ok: false; error: AuthMessageKey } | null
  >(null);

  useEffect(() => {
    if (status === 'idle' || status === 'error') {
      load();
    }
  }, [status, load]);
  useEffect(() => {
    if (profile && name === null) {
      setName(profile.fullName);
    }
  }, [profile, name]);

  const onSaveName = async () => {
    if (!profile || name === null) {
      return;
    }
    setSavingName(true);
    const ok = await save({ ...profile, fullName: name });
    setSavingName(false);
    setNameResult(ok ? 'saved' : 'failed');
  };

  const errors = submitted
    ? {
        current: current ? undefined : ('validation.required' as const),
        next: validatePassword(next),
        confirmation: validatePasswordConfirmation(next, confirmation),
      }
    : {};

  const onChangePassword = async () => {
    setSubmitted(true);
    setPasswordResult(null);
    if (
      !current ||
      validatePassword(next) ||
      validatePasswordConfirmation(next, confirmation)
    ) {
      return;
    }
    setChanging(true);
    const result = await changePassword(current, next);
    setChanging(false);
    setPasswordResult(result);
    if (result.ok) {
      setCurrent('');
      setNext('');
      setConfirmation('');
      setSubmitted(false);
    }
  };

  const header = (
    <AppHeader title={t('profile.title')} onBack={() => navigation.goBack()} />
  );
  if (status === 'error' && !profile) {
    return (
      <AppScreen header={header}>
        <AppErrorState message={t('profile.loadFailed')} onRetry={load} />
      </AppScreen>
    );
  }
  if (!profile || name === null) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={56} />
      </AppScreen>
    );
  }

  // The card shows the saved name; typing in the field below only changes it after Save.
  const givenName = profile.fullName.trim() || profile.businessName.trim();

  return (
    <AppScreen scroll header={header}>
      <AppCard style={styles.hero}>
        <AppAvatar
          name={givenName || email}
          uri={profile.logoData || undefined}
          size={72}
        />
        <View style={styles.heroText}>
          <AppText variant="cardTitle">
            {givenName || t('settings.addName')}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {email}
          </AppText>
        </View>
      </AppCard>

      <AppSection title={t('profile.account')}>
        <AppCard>
          {nameResult === 'saved' ? (
            <FormMessage kind="success">{t('profile.saved')}</FormMessage>
          ) : null}
          {nameResult === 'failed' ? (
            <FormMessage kind="error">{t('profile.saveFailed')}</FormMessage>
          ) : null}
          <View style={styles.readOnly}>
            <AppText variant="caption" color="textMuted">
              {t('profile.email')}
            </AppText>
            <AppText>{email}</AppText>
          </View>
          <AppFormField label={t('profile.name')}>
            <AppTextInput
              value={name}
              onChangeText={text => {
                setName(text);
                setNameResult(null);
              }}
              autoCapitalize="words"
            />
          </AppFormField>
          <AppButton
            title={t('common.save')}
            onPress={onSaveName}
            loading={savingName}
            fullWidth
          />
        </AppCard>
      </AppSection>

      <AppSection title={t('profile.passwordSection')}>
        <AppCard>
          {passwordResult?.ok ? (
            <FormMessage kind="success">
              {t('profile.passwordChanged')}
            </FormMessage>
          ) : null}
          {passwordResult && !passwordResult.ok ? (
            <FormMessage kind="error">{t(passwordResult.error)}</FormMessage>
          ) : null}
          <AppFormField
            label={t('profile.currentPassword')}
            error={errors.current ? t(errors.current) : undefined}
          >
            <AppTextInput
              value={current}
              onChangeText={setCurrent}
              secureTextEntry
              autoCapitalize="none"
              hasError={Boolean(errors.current)}
            />
          </AppFormField>
          <AppFormField
            label={t('profile.newPassword')}
            error={errors.next ? t(errors.next) : undefined}
          >
            <AppTextInput
              value={next}
              onChangeText={setNext}
              secureTextEntry
              autoCapitalize="none"
              hasError={Boolean(errors.next)}
            />
          </AppFormField>
          <AppFormField
            label={t('profile.confirmNewPassword')}
            error={errors.confirmation ? t(errors.confirmation) : undefined}
          >
            <AppTextInput
              value={confirmation}
              onChangeText={setConfirmation}
              secureTextEntry
              autoCapitalize="none"
              hasError={Boolean(errors.confirmation)}
            />
          </AppFormField>
          <AppButton
            title={t('profile.changePassword')}
            variant="outline"
            onPress={onChangePassword}
            loading={changing}
            fullWidth
          />
        </AppCard>
      </AppSection>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  heroText: { flex: 1, gap: spacing.xxs },
  readOnly: { gap: spacing.xxs, marginBottom: spacing.lg },
});
