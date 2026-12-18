import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton, AppHeader, AppScreen, AppText } from '@/components/common';
import { AppErrorState, AppSkeleton } from '@/components/feedback';
import { AppFormField, AppTextInput } from '@/components/forms';
import { FormMessage } from '@/features/auth/components/FormMessage';
import { useProfileStore } from '@/store/profileStore';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import type { Profile } from '../profileApi';
import { pickLogo } from '../logo';

const PREFIX = /^[A-Za-z0-9]{1,8}$/;

/** Business details (shown on every PDF) and quotation preferences. */
export function BusinessSettingsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const status = useProfileStore(s => s.status);
  const saved = useProfileStore(s => s.profile);
  const load = useProfileStore(s => s.load);
  const save = useProfileStore(s => s.save);

  const [form, setForm] = useState<Profile | null>(null);
  const [prefixError, setPrefixError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'saved' | 'failed' | null>(null);
  const [logoError, setLogoError] = useState<
    'unsupported' | 'too_large' | 'failed' | null
  >(null);

  useEffect(() => {
    if (status === 'idle' || status === 'error') {
      load();
    }
  }, [status, load]);
  useEffect(() => {
    if (saved && !form) {
      setForm(saved);
    }
  }, [saved, form]);

  const set = (field: keyof Profile) => (text: string) => {
    setForm(prev => (prev ? { ...prev, [field]: text } : prev));
    setResult(null);
    if (field === 'quotationPrefix') {
      setPrefixError(false);
    }
  };

  const onChooseLogo = async () => {
    const picked = await pickLogo();
    if (picked.status === 'cancelled') {
      return;
    }
    if (picked.status === 'picked') {
      setLogoError(null);
      setResult(null);
      setForm(prev => (prev ? { ...prev, logoData: picked.logo } : prev));
      return;
    }
    setLogoError(picked.status);
  };

  const onRemoveLogo = () => {
    setLogoError(null);
    setResult(null);
    setForm(prev => (prev ? { ...prev, logoData: '' } : prev));
  };

  const onSave = async () => {
    if (!form) {
      return;
    }
    if (!PREFIX.test(form.quotationPrefix.trim())) {
      setPrefixError(true);
      return;
    }
    setBusy(true);
    setResult((await save(form)) ? 'saved' : 'failed');
    setBusy(false);
  };

  const header = (
    <AppHeader title={t('business.title')} onBack={() => navigation.goBack()} />
  );

  if (status === 'error' && !form) {
    return (
      <AppScreen header={header}>
        <AppErrorState message={t('errors.loadFailed')} onRetry={load} />
      </AppScreen>
    );
  }
  if (!form) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={56} />
      </AppScreen>
    );
  }

  return (
    <AppScreen
      scroll
      header={header}
      footer={
        <AppButton
          title={t('common.save')}
          onPress={onSave}
          loading={busy}
          fullWidth
        />
      }
    >
      {result === 'saved' ? (
        <FormMessage kind="success">{t('business.saved')}</FormMessage>
      ) : null}
      {result === 'failed' ? (
        <FormMessage kind="error">{t('business.saveFailed')}</FormMessage>
      ) : null}

      <AppText variant="sectionHeading" style={styles.heading}>
        {t('business.section')}
      </AppText>
      <AppFormField label={t('business.logo')} hint={t('business.logoHint')}>
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            {form.logoData ? (
              <Image
                source={{ uri: form.logoData }}
                style={styles.logoImage}
                resizeMode="contain"
                accessibilityLabel={t('business.logoPreview')}
              />
            ) : (
              <AppText variant="caption" color="textMuted" align="center">
                {t('business.logo')}
              </AppText>
            )}
          </View>
          <View style={styles.logoActions}>
            <AppButton
              title={
                form.logoData
                  ? t('business.logoChange')
                  : t('business.logoChoose')
              }
              variant="outline"
              size="sm"
              onPress={onChooseLogo}
            />
            {form.logoData ? (
              <AppButton
                title={t('business.logoRemove')}
                variant="ghost"
                size="sm"
                onPress={onRemoveLogo}
              />
            ) : null}
          </View>
        </View>
      </AppFormField>
      {logoError ? (
        <FormMessage kind="error">
          {logoError === 'unsupported'
            ? t('business.logoUnsupported')
            : logoError === 'too_large'
            ? t('business.logoTooLarge')
            : t('business.logoFailed')}
        </FormMessage>
      ) : null}
      {form.logoData !== (saved?.logoData ?? '') && !logoError ? (
        <AppText variant="caption" color="textMuted" style={styles.logoNote}>
          {t('business.logoNotSaved')}
        </AppText>
      ) : null}
      <AppFormField label={t('business.name')}>
        <AppTextInput
          value={form.businessName}
          onChangeText={set('businessName')}
          autoCapitalize="words"
        />
      </AppFormField>
      <AppFormField label={t('business.address')}>
        <AppTextInput
          value={form.businessAddress}
          onChangeText={set('businessAddress')}
          multiline
        />
      </AppFormField>
      <AppFormField label={t('business.phone')}>
        <AppTextInput
          value={form.businessPhone}
          onChangeText={set('businessPhone')}
          keyboardType="phone-pad"
        />
      </AppFormField>
      <AppFormField label={t('business.email')}>
        <AppTextInput
          value={form.businessEmail}
          onChangeText={set('businessEmail')}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </AppFormField>

      <AppText variant="sectionHeading" style={styles.heading}>
        {t('business.quotationSection')}
      </AppText>
      <AppFormField
        label={t('business.prefix')}
        hint={t('business.prefixHint')}
        error={prefixError ? t('business.prefixInvalid') : undefined}
      >
        <AppTextInput
          value={form.quotationPrefix}
          onChangeText={set('quotationPrefix')}
          autoCapitalize="characters"
          maxLength={8}
          hasError={prefixError}
        />
      </AppFormField>
      <AppFormField label={t('business.terms')}>
        <AppTextInput
          value={form.quotationTerms}
          onChangeText={set('quotationTerms')}
          multiline
        />
      </AppFormField>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: spacing.md, marginBottom: spacing.md },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logoBox: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoNote: { marginBottom: spacing.md },
  logoImage: { width: '100%', height: '100%' },
  logoActions: { flex: 1, alignItems: 'flex-start', gap: spacing.xs },
});
