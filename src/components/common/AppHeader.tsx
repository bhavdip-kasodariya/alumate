import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BackIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { sizes, spacing } from '@/theme/spacing';
import { AppIconButton } from './AppIconButton';
import { AppText } from './AppText';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  /** When provided, a back button is shown. */
  onBack?: () => void;
  /** Action buttons placed on the right. */
  right?: React.ReactNode;
}

export function AppHeader({ title, subtitle, onBack, right }: AppHeaderProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.side}>
        {onBack ? (
          <AppIconButton
            icon={BackIcon}
            onPress={onBack}
            accessibilityLabel={t('common.back')}
          />
        ) : null}
      </View>
      <View style={styles.titleBox}>
        <AppText variant="cardTitle" align="center" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" align="center">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.side, styles.sideRight]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: sizes.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  side: { width: sizes.touchTarget + spacing.sm, justifyContent: 'center' },
  sideRight: { alignItems: 'flex-end' },
  titleBox: { flex: 1, paddingHorizontal: spacing.xs },
});
