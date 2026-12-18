/**
 * Brand colours come from the product brief; the rest are derived neutrals and
 * status colours.
 *
 * Accessibility note: the brand secondary (#0D9488) is only ~3.7:1 against white,
 * so it is used for fills/accents. Teal TEXT on light backgrounds must use
 * `secondaryDark`, which passes WCAG AA (verified in tests/unit/theme.test.ts).
 */
export const colors = {
  primary: '#12304A',
  primaryPressed: '#0C2236',
  primarySoft: '#E6EDF3',
  secondary: '#0D9488',
  secondaryDark: '#0F766E',
  secondarySoft: '#CCFBF1',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',

  text: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textOnPrimary: '#FFFFFF',

  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  success: '#15803D',
  successSoft: '#DCFCE7',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
  info: '#1D4ED8',
  infoSoft: '#DBEAFE',

  disabled: '#CBD5E1',
  disabledText: '#94A3B8',
  overlay: 'rgba(15, 23, 42, 0.5)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;
