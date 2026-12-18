import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppBottomSheet } from '@/components/common/AppBottomSheet';
import { AppText } from '@/components/common/AppText';
import { CheckIcon, ChevronDownIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, sizes, spacing } from '@/theme/spacing';
import { AppFormField } from './AppFormField';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface AppDropdownProps<T extends string = string> {
  label: string;
  options: readonly DropdownOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

/** Select control that opens a bottom sheet list (works the same on iOS/Android). */
export function AppDropdown<T extends string = string>({
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
  required,
  disabled = false,
}: AppDropdownProps<T>) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const selected = options.find(option => option.value === value);

  return (
    <AppFormField label={label} error={error} required={required}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${
          selected?.label ?? placeholder ?? t('common.select')
        }`}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[
          styles.control,
          error ? styles.controlError : null,
          disabled && styles.controlDisabled,
        ]}
      >
        <AppText style={styles.value} color={selected ? 'text' : 'textMuted'}>
          {selected?.label ?? placeholder ?? t('common.select')}
        </AppText>
        <ChevronDownIcon size={sizes.iconSm} color={colors.textMuted} />
      </Pressable>
      <AppBottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title={label}
      >
        {options.map(option => {
          const isSelected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{
                selected: isSelected,
                disabled: option.disabled,
              }}
              disabled={option.disabled}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
              style={styles.option}
            >
              <AppText
                style={styles.value}
                color={option.disabled ? 'disabledText' : 'text'}
                weight={isSelected ? 'semibold' : 'regular'}
              >
                {option.label}
              </AppText>
              {isSelected ? (
                <CheckIcon size={sizes.iconSm} color={colors.secondaryDark} />
              ) : (
                <View />
              )}
            </Pressable>
          );
        })}
      </AppBottomSheet>
    </AppFormField>
  );
}

const styles = StyleSheet.create({
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.inputHeight,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: sizes.borderWidth,
    borderColor: colors.borderStrong,
    gap: spacing.sm,
  },
  controlError: { borderColor: colors.danger },
  controlDisabled: { backgroundColor: colors.surfaceMuted },
  value: { flex: 1 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: sizes.touchTarget,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
});
