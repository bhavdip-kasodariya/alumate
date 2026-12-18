import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/common/AppButton';
import { AppText } from '@/components/common/AppText';
import type { IconProps } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

export interface AppEmptyStateProps {
  title: string;
  message?: string;
  icon?: (props: IconProps) => React.JSX.Element;
  actionLabel?: string;
  onAction?: () => void;
}

export function AppEmptyState({
  title,
  message,
  icon: Icon,
  actionLabel,
  onAction,
}: AppEmptyStateProps) {
  return (
    <View style={styles.container}>
      {Icon ? (
        <View style={styles.iconCircle}>
          <Icon size={32} color={colors.primary} />
        </View>
      ) : null}
      <AppText variant="sectionHeading" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText color="textMuted" align="center" style={styles.message}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <AppButton
          title={actionLabel}
          onPress={onAction}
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
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  message: { marginTop: spacing.sm },
  action: { marginTop: spacing.xl, alignSelf: 'stretch' },
});
