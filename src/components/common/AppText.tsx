import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';
import { useSettingsStore } from '@/store/settingsStore';
import { ColorName, colors } from '@/theme/colors';
import { FontWeight, TextVariant, textStyle } from '@/theme/typography';

export interface AppTextProps extends Omit<TextProps, 'style'> {
  variant?: TextVariant;
  color?: ColorName;
  /** Override the variant's default weight. */
  weight?: FontWeight;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

/**
 * The only text component screens should use. It picks Montserrat or Noto Sans
 * Gujarati from the current UI language and applies the typography variant, so
 * font families and sizes are never repeated across screens.
 */
export function AppText({
  variant = 'body',
  color = 'text',
  weight,
  align,
  style,
  maxFontSizeMultiplier = 1.4,
  ...rest
}: AppTextProps) {
  const language = useSettingsStore(state => state.language);
  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        textStyle(variant, language, weight),
        { color: colors[color] },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    />
  );
}
