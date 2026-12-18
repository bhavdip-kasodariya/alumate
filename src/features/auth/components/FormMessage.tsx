import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

interface FormMessageProps {
  kind: 'error' | 'success';
  children: string;
}

/** Form-level message (server error or success note) above the submit button. */
export function FormMessage({ kind, children }: FormMessageProps) {
  return (
    <View
      style={[styles.box, kind === 'error' ? styles.error : styles.success]}
      accessibilityRole={kind === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <AppText
        variant="caption"
        color={kind === 'error' ? 'danger' : 'success'}
      >
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  error: { backgroundColor: colors.dangerSoft },
  success: { backgroundColor: colors.successSoft },
});
