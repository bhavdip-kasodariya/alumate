import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import { WarningIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

export interface AppErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function AppErrorState({
  title,
  message,
  onRetry,
  retryLabel,
}: AppErrorStateProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.iconCircle}>
        <WarningIcon size={32} color={colors.danger} />
      </View>
      {title ? (
        <AppText variant="sectionHeading" align="center">
          {title}
        </AppText>
      ) : null}
      <AppText color="textMuted" align="center" style={styles.message}>
        {message ?? t('errors.generic')}
      </AppText>
      {onRetry ? (
        <AppButton
          title={retryLabel ?? t('common.retry')}
          onPress={onRetry}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  message: { marginTop: spacing.sm },
  action: { marginTop: spacing.xl, alignSelf: 'stretch' },
});
