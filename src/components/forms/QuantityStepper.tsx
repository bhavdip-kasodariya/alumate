import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIconButton } from '@/components/common/AppIconButton';
import { AddIcon, MinusIcon } from '@/components/icons';
import { spacing } from '@/theme/spacing';
import { AppFormField } from './AppFormField';
import { AppTextInput } from './AppTextInput';

export interface QuantityStepperProps {
  label: string;
  /** Raw text so the number can be typed freely. */
  value: string;
  onChangeValue: (text: string, parsed: number | null) => void;
  error?: string;
  minusLabel: string;
  plusLabel: string;
  /** Largest value the + button can reach. */
  max?: number;
}

const parse = (text: string) => (/^\d+$/.test(text) ? Number(text) : null);

/** Whole-number quantity with big − / + buttons (easier than typing on a phone). */
export function QuantityStepper({
  label,
  value,
  onChangeValue,
  error,
  minusLabel,
  plusLabel,
  max = 9999,
}: QuantityStepperProps) {
  const current = parse(value) ?? 0;
  const set = (n: number) => onChangeValue(String(n), n);
  return (
    <AppFormField label={label} error={error} required>
      <View style={styles.row}>
        <AppIconButton
          icon={MinusIcon}
          variant="tonal"
          accessibilityLabel={minusLabel}
          onPress={() => set(Math.max(1, current - 1))}
          disabled={current <= 1}
        />
        <View style={styles.input}>
          <AppTextInput
            value={value}
            onChangeText={text => {
              const clean = text.replace(/[^0-9]/g, '');
              onChangeValue(clean, parse(clean));
            }}
            keyboardType="number-pad"
            textAlign="center"
            hasError={Boolean(error)}
            accessibilityLabel={label}
          />
        </View>
        <AppIconButton
          icon={AddIcon}
          variant="tonal"
          accessibilityLabel={plusLabel}
          onPress={() => set(Math.min(max, current + 1))}
          disabled={current >= max}
        />
      </View>
    </AppFormField>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  input: { flex: 1 },
});
