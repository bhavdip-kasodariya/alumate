/** 4-point spacing scale. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Layout constants shared by interactive components. */
export const sizes = {
  /** Minimum touch target (iOS HIG 44pt / Material 48dp -> use 48). */
  touchTarget: 48,
  inputHeight: 48,
  buttonHeight: 52,
  buttonHeightSmall: 40,
  iconSm: 18,
  iconMd: 24,
  iconLg: 32,
  headerHeight: 56,
  borderWidth: 1,
} as const;
