import React, { ComponentRef, forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { EyeIcon, EyeOffIcon } from '@/components/icons';
import { useEnsureInputVisible } from '@/components/common/KeyboardAwareScrollView';
import { useSettingsStore } from '@/store/settingsStore';
import { colors } from '@/theme/colors';
import { radius, sizes, spacing } from '@/theme/spacing';
import { textStyle } from '@/theme/typography';

export interface AppTextInputProps extends Omit<TextInputProps, 'style'> {
  /** Draws the error border; the message itself is shown by AppFormField. */
  hasError?: boolean;
  /** Fixed trailing adornment (e.g. a unit label). */
  suffix?: React.ReactNode;
  /** Leading adornment (e.g. an icon). */
  prefix?: React.ReactNode;
}

export const AppTextInput = forwardRef<
  ComponentRef<typeof TextInput>,
  AppTextInputProps
>(
  (
    {
      hasError = false,
      suffix,
      prefix,
      editable = true,
      secureTextEntry,
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslation();
    const language = useSettingsStore(s => s.language);
    // Password fields get a show/hide eye; the field starts hidden.
    const [revealed, setRevealed] = useState(false);
    const [focused, setFocused] = useState(false);
    const ensureVisible = useEnsureInputVisible();
    return (
      <View
        style={[
          styles.container,
          focused && styles.focused,
          hasError && styles.error,
          !editable && styles.disabled,
        ]}
      >
        {prefix}
        <TextInput
          ref={ref}
          editable={editable}
          placeholderTextColor={colors.textMuted}
          onFocus={event => {
            setFocused(true);
            ensureVisible();
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, textStyle('body', language)]}
          secureTextEntry={secureTextEntry && !revealed}
          {...rest}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              revealed ? t('common.hidePassword') : t('common.showPassword')
            }
            accessibilityState={{ selected: revealed }}
            onPress={() => setRevealed(v => !v)}
            hitSlop={8}
            style={styles.eye}
          >
            {revealed ? (
              <EyeOffIcon size={22} color={colors.textMuted} />
            ) : (
              <EyeIcon size={22} color={colors.textMuted} />
            )}
          </Pressable>
        ) : null}
        {suffix}
      </View>
    );
  },
);
AppTextInput.displayName = 'AppTextInput';

const styles = StyleSheet.create({
  container: {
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
  eye: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    marginRight: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focused: { borderColor: colors.primary, borderWidth: 2 },
  error: { borderColor: colors.danger },
  disabled: { backgroundColor: colors.surfaceMuted },
  input: {
    flex: 1,
    color: colors.text,
    paddingVertical: 0,
    minHeight: sizes.inputHeight,
  },
});
