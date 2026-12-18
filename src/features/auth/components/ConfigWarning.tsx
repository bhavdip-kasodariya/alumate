import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '@/components/common';
import {
  isSupabaseConfigured,
  missingConfig,
} from '@/services/supabase/client';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

/** Shown when .env is incomplete. Lists the missing variable names only, never values. */
export function ConfigWarning() {
  const { t } = useTranslation();
  if (isSupabaseConfigured) {
    return null;
  }
  return (
    <View style={styles.box} accessibilityRole="alert">
      <AppText variant="bodyStrong" color="warning">
        {t('errors.configMissingTitle')}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        {t('errors.configMissingMessage', { names: missingConfig.join(', ') })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
});
