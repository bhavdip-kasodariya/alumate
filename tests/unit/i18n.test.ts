import en from '@/i18n/locales/en.json';
import gu from '@/i18n/locales/gu.json';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return typeof value === 'string'
        ? { ...acc, [path]: value }
        : { ...acc, ...flatten(value, path) };
    },
    {},
  );
}

const placeholders = (text: string) =>
  (text.match(/{{\s*\w+\s*}}/g) ?? []).sort().join('|');
const flatEn = flatten(en as Tree);
const flatGu = flatten(gu as Tree);

describe('translation files', () => {
  it('have exactly the same keys in English and Gujarati', () => {
    expect(Object.keys(flatGu).sort()).toEqual(Object.keys(flatEn).sort());
  });
  it('have no empty strings', () => {
    for (const [key, value] of [
      ...Object.entries(flatEn),
      ...Object.entries(flatGu),
    ]) {
      expect([key, value.trim().length > 0]).toEqual([key, true]);
    }
  });
  it('use the same interpolation placeholders in both languages', () => {
    for (const key of Object.keys(flatEn)) {
      expect([key, placeholders(flatGu[key]!)]).toEqual([
        key,
        placeholders(flatEn[key]!),
      ]);
    }
  });
  it('contain Gujarati script in Gujarati strings (spot check)', () => {
    expect(/[\u0A80-\u0AFF]/.test(flatGu['tabs.home']!)).toBe(true);
  });
});
