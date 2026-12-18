import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '@/components/common/AppText';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export interface AppLoaderProps {
  message?: string;
  /** Fill the available space and centre (full-screen loading). */
  fullScreen?: boolean;
  size?: 'small' | 'large';
}

export function AppLoader({
  message,
  fullScreen = false,
  size = 'large',
}: AppLoaderProps) {
  const { t } = useTranslation();
  const text = message ?? t('common.loading');
  return (
    <View
      style={[styles.container, fullScreen && styles.fullScreen]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={text}
    >
      <ActivityIndicator size={size} color={colors.primary} />
      {message !== '' ? (
        <AppText variant="caption" color="textMuted" style={styles.text}>
          {text}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  fullScreen: { flex: 1, backgroundColor: colors.background },
  text: { marginTop: spacing.sm },
});
