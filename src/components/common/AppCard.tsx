import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '@/theme/colors';
import { shadows } from '@/theme/shadows';
import { radius, spacing } from '@/theme/spacing';

export interface AppCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Inner padding; use 'none' for edge-to-edge content such as images. */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  elevated?: boolean;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}

const paddings = { none: 0, sm: spacing.sm, md: spacing.lg, lg: spacing.xl };

export function AppCard({
  children,
  onPress,
  accessibilityLabel,
  padding = 'md',
  elevated = true,
  selected = false,
  style,
}: AppCardProps) {
  const cardStyle = [
    styles.card,
    elevated && shadows.sm,
    selected && styles.selected,
    { padding: paddings[padding] },
    style,
  ];

  if (!onPress) {
    return <View style={cardStyle}>{children}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: { borderColor: colors.secondary, borderWidth: 2 },
  pressed: { opacity: 0.85 },
});
