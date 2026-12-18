import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors } from '@/theme/colors';
import { sizes, spacing } from '@/theme/spacing';

export interface AppRadioButtonProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

/** One radio option. Group several and keep the selected value in the parent. */
export function AppRadioButton({
  label,
  selected,
  onSelect,
  disabled = false,
}: AppRadioButtonProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onSelect}
      style={styles.row}
    >
      <View
        style={[
          styles.outer,
          selected && styles.outerSelected,
          disabled && styles.disabled,
        ]}
      >
        {selected ? <View style={styles.inner} /> : null}
      </View>
      <AppText style={styles.label} color={disabled ? 'disabledText' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.touchTarget,
    gap: spacing.md,
  },
  outer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  outerSelected: { borderColor: colors.primary },
  inner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  disabled: { opacity: 0.5 },
  label: { flex: 1 },
});
