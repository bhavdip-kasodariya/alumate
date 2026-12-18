import { colors } from '@/theme/colors';
import { fontFamily, textStyle } from '@/theme/typography';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map(c =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe('brand colours', () => {
  it('matches the brief', () => {
    expect(colors.primary).toBe('#12304A');
    expect(colors.secondary).toBe('#0D9488');
    expect(colors.background).toBe('#F8FAFC');
    expect(colors.text).toBe('#1E293B');
  });
});

describe('WCAG AA text contrast (>= 4.5:1)', () => {
  it.each([
    ['text on background', colors.text, colors.background],
    ['text on surface', colors.text, colors.surface],
    ['textSecondary on background', colors.textSecondary, colors.background],
    ['textMuted on background', colors.textMuted, colors.background],
    ['textMuted on surface', colors.textMuted, colors.surface],
    ['white on primary', colors.textOnPrimary, colors.primary],
    [
      'white on secondaryDark (secondary button)',
      colors.textOnPrimary,
      colors.secondaryDark,
    ],
    ['white on danger', colors.textOnPrimary, colors.danger],
    ['secondaryDark text on surface', colors.secondaryDark, colors.surface],
    ['primary text on primarySoft', colors.primary, colors.primarySoft],
    ['danger on surface', colors.danger, colors.surface],
    ['warning on warningSoft', colors.warning, colors.warningSoft],
    ['success on successSoft', colors.success, colors.successSoft],
  ])('%s', (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('documents why raw brand teal is not used for small text', () => {
    expect(contrast(colors.secondary, colors.surface)).toBeLessThan(4.5);
  });
});

describe('typography', () => {
  it('uses Montserrat for English and Noto Sans Gujarati for Gujarati', () => {
    expect(fontFamily('en', 'regular')).toBe('Montserrat-Regular');
    expect(fontFamily('gu', 'bold')).toBe('NotoSansGujarati-Bold');
  });
  it('gives Gujarati more line height at the same font size', () => {
    const en = textStyle('body', 'en');
    const gu = textStyle('body', 'gu');
    expect(gu.fontSize).toBe(en.fontSize);
    expect(gu.lineHeight!).toBeGreaterThan(en.lineHeight!);
  });
});
