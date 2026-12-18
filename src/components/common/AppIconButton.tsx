import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import type { IconProps } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, sizes } from '@/theme/spacing';

export interface AppIconButtonProps {
  icon: (props: IconProps) => React.JSX.Element;
  onPress: () => void;
  /** Required: icon-only buttons must be labelled for screen readers. */
  accessibilityLabel: string;
  variant?: 'plain' | 'filled' | 'tonal';
  size?: number;
  disabled?: boolean;
  style?: ViewStyle;
}

export function AppIconButton({
  icon: Icon,
  onPress,
  accessibilityLabel,
  variant = 'plain',
  size = sizes.iconMd,
  disabled = false,
  style,
}: AppIconButtonProps) {
  const iconColor =
    variant === 'filled' ? colors.textOnPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.base,
        variant === 'filled' && styles.filled,
        variant === 'tonal' && styles.tonal,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Icon size={size} color={disabled ? colors.disabledText : iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { backgroundColor: colors.primary },
  tonal: { backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
});
