import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export function AppDivider({ inset = false }: { inset?: boolean }) {
  return <View style={[styles.line, inset && styles.inset]} />;
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: colors.border,
  },
  inset: { marginHorizontal: spacing.lg },
});
