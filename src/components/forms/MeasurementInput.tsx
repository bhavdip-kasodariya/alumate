import React from 'react';
import { AppText } from '@/components/common/AppText';
import { parseDecimal } from '@/utils/format';
import { AppFormField } from './AppFormField';
import { AppTextInput } from './AppTextInput';

export interface MeasurementInputProps {
  label: string;
  /** Raw text so the user can type "36." without it being rewritten. */
  value: string;
  /** Called with the sanitised text and its parsed number (null if empty/invalid). */
  onChangeValue: (text: string, parsed: number | null) => void;
  unit?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  /** Allow whole numbers only (quantities). */
  integer?: boolean;
  placeholder?: string;
}

/**
 * Numeric input for inch measurements and quantities. It only filters what can
 * be typed; it never rounds or changes a value, so Excel-exact numbers survive.
 * Range validation is done by the caller and passed back through `error`.
 */
export function MeasurementInput({
  label,
  value,
  onChangeValue,
  unit,
  error,
  hint,
  required,
  integer = false,
  placeholder,
}: MeasurementInputProps) {
  const handleChange = (raw: string) => {
    // Accept a comma decimal separator typed on some keyboards.
    let text = raw
      .replace(',', '.')
      .replace(integer ? /[^0-9]/g : /[^0-9.]/g, '');
    if (!integer) {
      const firstDot = text.indexOf('.');
      if (firstDot !== -1) {
        text =
          text.slice(0, firstDot + 1) +
          text.slice(firstDot + 1).replace(/\./g, '');
      }
    }
    onChangeValue(text, parseDecimal(text));
  };

  return (
    <AppFormField label={label} error={error} hint={hint} required={required}>
      <AppTextInput
        value={value}
        onChangeText={handleChange}
        keyboardType={integer ? 'number-pad' : 'decimal-pad'}
        placeholder={placeholder ?? '0'}
        hasError={Boolean(error)}
        accessibilityLabel={unit ? `${label} (${unit})` : label}
        suffix={
          unit ? (
            <AppText variant="label" color="textMuted">
              {unit}
            </AppText>
          ) : undefined
        }
      />
    </AppFormField>
  );
}
