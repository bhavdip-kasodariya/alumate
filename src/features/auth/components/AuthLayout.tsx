import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppScreen, AppText } from '@/components/common';
import { WindowIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** Shared frame of the login, register and forgot-password screens. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <AppScreen scroll contentStyle={styles.content}>
      <View style={styles.logo}>
        <WindowIcon size={36} color={colors.textOnPrimary} />
      </View>
      <AppText variant="screenTitle" align="center" accessibilityRole="header">
        {title}
      </AppText>
      <AppText color="textMuted" align="center" style={styles.subtitle}>
        {subtitle}
      </AppText>
      {children}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  logo: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.xl },
});
