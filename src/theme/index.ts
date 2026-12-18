import { colors } from './colors';
import { shadows } from './shadows';
import { radius, sizes, spacing } from './spacing';

export const theme = { colors, spacing, radius, sizes, shadows } as const;
export type Theme = typeof theme;

export { colors, shadows, radius, sizes, spacing };
export * from './typography';
