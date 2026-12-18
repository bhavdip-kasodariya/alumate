import { TextStyle } from 'react-native';

export type AppLanguage = 'en' | 'gu';
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

/**
 * Font family names equal the PostScript names of the files in
 * src/assets/fonts (required for both iOS and Android custom fonts).
 * English uses Montserrat; Gujarati uses Noto Sans Gujarati, which also
 * covers Latin digits and the rupee sign.
 */
const families: Record<AppLanguage, Record<FontWeight, string>> = {
  en: {
    regular: 'Montserrat-Regular',
    medium: 'Montserrat-Medium',
    semibold: 'Montserrat-SemiBold',
    bold: 'Montserrat-Bold',
  },
  gu: {
    regular: 'NotoSansGujarati-Regular',
    medium: 'NotoSansGujarati-Medium',
    semibold: 'NotoSansGujarati-SemiBold',
    bold: 'NotoSansGujarati-Bold',
  },
};

/** Gujarati glyphs are taller and need more vertical room than Latin text. */
const lineHeightScale: Record<AppLanguage, number> = { en: 1, gu: 1.2 };

export type TextVariant =
  | 'screenTitle'
  | 'sectionHeading'
  | 'cardTitle'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'button'
  | 'buttonSmall'
  | 'caption'
  | 'error'
  | 'value'
  | 'price';

interface VariantSpec {
  fontSize: number;
  lineHeight: number;
  weight: FontWeight;
  letterSpacing?: number;
}

const variants: Record<TextVariant, VariantSpec> = {
  screenTitle: { fontSize: 24, lineHeight: 32, weight: 'bold' },
  sectionHeading: { fontSize: 18, lineHeight: 26, weight: 'semibold' },
  cardTitle: { fontSize: 16, lineHeight: 22, weight: 'semibold' },
  body: { fontSize: 14, lineHeight: 21, weight: 'regular' },
  bodyStrong: { fontSize: 14, lineHeight: 21, weight: 'semibold' },
  label: { fontSize: 13, lineHeight: 18, weight: 'medium' },
  button: { fontSize: 15, lineHeight: 20, weight: 'semibold' },
  buttonSmall: { fontSize: 13, lineHeight: 18, weight: 'semibold' },
  caption: { fontSize: 12, lineHeight: 17, weight: 'regular' },
  error: { fontSize: 12, lineHeight: 17, weight: 'medium' },
  /** Numerical values (measurements, quantities). */
  value: { fontSize: 16, lineHeight: 22, weight: 'semibold' },
  /** Monetary amounts. */
  price: { fontSize: 20, lineHeight: 28, weight: 'bold' },
};

export function fontFamily(language: AppLanguage, weight: FontWeight): string {
  return families[language][weight];
}

export function textStyle(
  variant: TextVariant,
  language: AppLanguage,
  weightOverride?: FontWeight,
): TextStyle {
  const spec = variants[variant];
  return {
    fontFamily: fontFamily(language, weightOverride ?? spec.weight),
    fontSize: spec.fontSize,
    lineHeight: Math.round(spec.lineHeight * lineHeightScale[language]),
    letterSpacing: spec.letterSpacing,
  };
}
