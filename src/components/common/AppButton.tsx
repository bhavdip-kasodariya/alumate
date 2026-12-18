import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import type { IconProps } from '@/components/icons';
import { ColorName, colors } from '@/theme/colors';
import { radius, sizes, spacing } from '@/theme/spacing';
import { AppText } from './AppText';

type Variant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'danger'
  | 'dangerSoft'
  | 'ghost';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: 'md' | 'sm';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: (props: IconProps) => React.JSX.Element;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const palette: Record<
  Variant,
  { background: string; pressed: string; text: ColorName; border?: string }
> = {
  primary: {
    background: colors.primary,
    pressed: colors.primaryPressed,
    text: 'textOnPrimary',
  },
  // White text on teal is ~3.7:1, acceptable only for large/bold text; the
  // button label is bold. Use `primary` for small or critical actions.
  secondary: {
    background: colors.secondaryDark,
    pressed: '#115E59',
    text: 'textOnPrimary',
  },
  danger: {
    background: colors.danger,
    pressed: '#991B1B',
    text: 'textOnPrimary',
  },
  // Soft red button for a leave/log-out style action that is not a destructive confirmation.
  dangerSoft: {
    background: colors.dangerSoft,
    pressed: '#FECACA',
    text: 'danger',
  },
  outline: {
    background: colors.transparent,
    pressed: colors.primarySoft,
    text: 'primary',
    border: colors.primary,
  },
  ghost: {
    background: colors.transparent,
    pressed: colors.primarySoft,
    text: 'primary',
  },
};

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  accessibilityLabel,
  style,
}: AppButtonProps) {
  const inactive = disabled || loading;
  const tone = palette[variant];
  const textColor: ColorName = inactive ? 'disabledText' : tone.text;
  const iconColor = colors[textColor];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      hitSlop={size === 'sm' ? 4 : 0}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        {
          backgroundColor: inactive
            ? variant === 'outline' || variant === 'ghost'
              ? colors.transparent
              : colors.disabled
            : pressed
            ? tone.pressed
            : tone.background,
          borderColor: inactive ? colors.disabled : tone.border,
          borderWidth: tone.border ? sizes.borderWidth : 0,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.disabledText} />
      ) : (
        <View style={styles.content}>
          {LeftIcon ? (
            <LeftIcon size={size === 'sm' ? 16 : 18} color={iconColor} />
          ) : null}
          <AppText
            variant={size === 'sm' ? 'buttonSmall' : 'button'}
            color={textColor}
            align="center"
            style={styles.label}
          >
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  md: { minHeight: sizes.buttonHeight },
  sm: { minHeight: sizes.buttonHeightSmall, paddingHorizontal: spacing.md },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  // Long translated labels wrap onto a second line instead of being cut off.
  label: { flexShrink: 1 },
});
