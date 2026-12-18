import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CloseIcon, SearchIcon } from '@/components/icons';
import { useSettingsStore } from '@/store/settingsStore';
import { colors } from '@/theme/colors';
import { radius, sizes, spacing } from '@/theme/spacing';
import { textStyle } from '@/theme/typography';
import { AppIconButton } from './AppIconButton';

export interface AppSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

/** Controlled search field. Debouncing/filtering belongs to the calling hook. */
export function AppSearchBar({
  value,
  onChangeText,
  placeholder,
  autoFocus,
}: AppSearchBarProps) {
  const { t } = useTranslation();
  const language = useSettingsStore(s => s.language);
  return (
    <View style={styles.container}>
      <SearchIcon size={sizes.iconSm} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? t('common.search')}
        placeholderTextColor={colors.textMuted}
        autoFocus={autoFocus}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder ?? t('common.search')}
        style={[styles.input, textStyle('body', language)]}
      />
      {value.length > 0 ? (
        <AppIconButton
          icon={CloseIcon}
          size={sizes.iconSm}
          onPress={() => onChangeText('')}
          accessibilityLabel={t('common.close')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.inputHeight,
    paddingLeft: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    color: colors.text,
    paddingVertical: 0,
    minHeight: sizes.inputHeight,
  },
});
