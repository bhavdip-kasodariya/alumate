import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme/spacing';
import { AppText } from './AppText';

export interface AppSectionProps {
  title: string;
  children: React.ReactNode;
}

/** A small muted heading with its content (a card or a list group) below. */
export function AppSection({ title, children }: AppSectionProps) {
  return (
    <View style={styles.section}>
      <AppText
        variant="caption"
        color="textMuted"
        weight="semibold"
        accessibilityRole="header"
      >
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg, gap: spacing.sm },
});
