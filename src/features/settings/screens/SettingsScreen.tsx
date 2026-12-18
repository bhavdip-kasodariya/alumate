import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppAvatar,
  AppBottomSheet,
  AppButton,
  AppConfirmationDialog,
  AppHeader,
  AppListGroup,
  AppListRow,
  AppScreen,
  AppSection,
  AppText,
} from '@/components/common';
import { AppRadioButton } from '@/components/forms';
import {
  BusinessIcon,
  EditIcon,
  GlobeIcon,
  LogoutIcon,
  QuotationIcon,
  RupeeIcon,
  WindowIcon,
} from '@/components/icons';
import { useAuthStore } from '@/store/authStore';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useProfileStore } from '@/store/profileStore';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { useSettingsStore } from '@/store/settingsStore';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import type { AppLanguage } from '@/theme/typography';
import { shadows } from '@/theme/shadows';

const LANGUAGE_OPTIONS: {
  value: AppLanguage;
  labelKey: 'settings.languageEnglish' | 'settings.languageGujarati';
}[] = [
  { value: 'en', labelKey: 'settings.languageEnglish' },
  { value: 'gu', labelKey: 'settings.languageGujarati' },
];

type LanguageSheet = 'app' | 'pdf' | null;

/**
 * Settings: the user's card on top, then grouped rows (prices, business, products, language)
 * and a soft red Log out button. Each row opens the same screen or choice as before.
 */
export function SettingsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const language = useSettingsStore(s => s.language);
  const pdfLanguage = useSettingsStore(s => s.pdfLanguage);
  const setLanguage = useSettingsStore(s => s.setLanguage);
  const setPdfLanguage = useSettingsStore(s => s.setPdfLanguage);

  const email = useAuthStore(s => s.session?.user.email) ?? '';
  const signOut = useAuthStore(s => s.signOut);
  const profile = useProfileStore(s => s.profile);
  const profileStatus = useProfileStore(s => s.status);
  const loadProfile = useProfileStore(s => s.load);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [sheet, setSheet] = useState<LanguageSheet>(null);

  useEffect(() => {
    if (profileStatus === 'idle') {
      loadProfile();
    }
  }, [profileStatus, loadProfile]);

  const givenName =
    profile?.fullName.trim() || profile?.businessName.trim() || '';
  // Without a name the card asks for one instead of printing the whole e-mail address as a title.
  const name = givenName || t('settings.addName');
  const languageName = (value: AppLanguage) =>
    t(
      value === 'gu' ? 'settings.languageGujarati' : 'settings.languageEnglish',
    );

  const onLogout = async () => {
    await signOut();
    // Drop the previous user's data so the next sign-in starts clean.
    useConfigStore.getState().reset();
    useCalculatorStore.getState().reset();
    useProfileStore.getState().reset();
    useQuotationDraftStore.getState().reset();
    setConfirmingLogout(false);
  };

  const chosen = sheet === 'pdf' ? pdfLanguage : language;
  const choose = (value: AppLanguage) => {
    if (sheet === 'pdf') {
      setPdfLanguage(value);
    } else {
      setLanguage(value);
    }
    setSheet(null);
  };

  return (
    <AppScreen
      scroll
      edges={['top', 'left', 'right']}
      header={<AppHeader title={t('settings.title')} />}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('profile.open')}
        onPress={() => navigation.navigate('Profile')}
        style={styles.profileCard}
      >
        <AppAvatar
          name={givenName || email}
          uri={profile?.logoData || undefined}
          size={56}
        />
        <View style={styles.profileText}>
          <AppText variant="cardTitle">{name}</AppText>
          {email ? (
            <AppText variant="caption" color="textMuted">
              {email}
            </AppText>
          ) : null}
          <AppText variant="caption" color="secondaryDark" weight="semibold">
            {t('profile.open')}
          </AppText>
        </View>
        <View style={styles.editBadge}>
          <EditIcon size={18} color={colors.primary} />
        </View>
      </Pressable>

      <AppSection title={t('settings.groupPrices')}>
        <AppListGroup>
          <AppListRow
            icon={RupeeIcon}
            label={t('settings.ratesOpen')}
            hint={t('settings.ratesHint')}
            onPress={() => navigation.navigate('Rates')}
          />
        </AppListGroup>
      </AppSection>

      <AppSection title={t('settings.groupBusiness')}>
        <AppListGroup>
          <AppListRow
            icon={BusinessIcon}
            label={t('business.open')}
            hint={t('business.openHint')}
            onPress={() => navigation.navigate('BusinessSettings')}
          />
        </AppListGroup>
      </AppSection>

      <AppSection title={t('settings.groupProducts')}>
        <AppListGroup>
          <AppListRow
            icon={WindowIcon}
            label={t('manage.title')}
            hint={t('manage.openHint')}
            value={t('settings.advanced')}
            valueColor="warning"
            onPress={() => navigation.navigate('ManageCategories')}
          />
        </AppListGroup>
      </AppSection>

      <AppSection title={t('settings.groupLanguage')}>
        <AppListGroup>
          <AppListRow
            icon={GlobeIcon}
            label={t('settings.appLanguage')}
            value={languageName(language)}
            onPress={() => setSheet('app')}
          />
          <AppListRow
            icon={QuotationIcon}
            label={t('settings.pdfLanguage')}
            value={languageName(pdfLanguage)}
            onPress={() => setSheet('pdf')}
          />
        </AppListGroup>
      </AppSection>

      <AppButton
        title={t('auth.logout')}
        variant="dangerSoft"
        leftIcon={LogoutIcon}
        onPress={() => setConfirmingLogout(true)}
        style={styles.logout}
        fullWidth
      />

      <AppBottomSheet
        visible={sheet !== null}
        onClose={() => setSheet(null)}
        title={
          sheet === 'pdf'
            ? t('settings.pdfLanguage')
            : t('settings.appLanguage')
        }
      >
        {LANGUAGE_OPTIONS.map(option => (
          <AppRadioButton
            key={option.value}
            label={t(option.labelKey)}
            selected={chosen === option.value}
            onSelect={() => choose(option.value)}
          />
        ))}
      </AppBottomSheet>

      <AppConfirmationDialog
        visible={confirmingLogout}
        title={t('auth.logoutTitle')}
        message={t('auth.logoutMessage')}
        confirmLabel={t('auth.logout')}
        onConfirm={onLogout}
        onCancel={() => setConfirmingLogout(false)}
        destructive
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  profileText: { flex: 1, gap: spacing.xxs },
  editBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  logout: { marginTop: spacing.xs, marginBottom: spacing.xl },
});
