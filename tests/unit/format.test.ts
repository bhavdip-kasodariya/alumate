import {
  formatCurrency,
  formatDate,
  formatInches,
  formatNumber,
  parseDecimal,
  roundHalfAwayFromZero,
} from '@/utils/format';

describe('roundHalfAwayFromZero', () => {
  it('rounds .5 up like Excel display rounding, free of float artefacts', () => {
    expect(roundHalfAwayFromZero(1.005, 2)).toBe(1.01); // toFixed gives 1.00
    expect(roundHalfAwayFromZero(2.675, 2)).toBe(2.68);
    expect(roundHalfAwayFromZero(-1.005, 2)).toBe(-1.01);
    expect(roundHalfAwayFromZero(0.5, 0)).toBe(1);
  });
});

describe('formatNumber (Indian grouping, Latin digits)', () => {
  it.each([
    [0, '0.00'],
    [999, '999.00'],
    [1000, '1,000.00'],
    [123456.5, '1,23,456.50'],
    [1234567.891, '12,34,567.89'],
    [100000000, '10,00,00,000.00'],
    [-1234.5, '-1,234.50'],
  ])('formats %p as %p', (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });

  it('does not show negative zero', () => {
    expect(formatNumber(-0.001)).toBe('0.00');
  });

  it('trims zeros when asked', () => {
    expect(formatNumber(36.5, 3, { trimZeros: true })).toBe('36.5');
    expect(formatNumber(36, 3, { trimZeros: true })).toBe('36');
  });

  it('returns a dash for non-finite values', () => {
    expect(formatNumber(NaN)).toBe('-');
    expect(formatNumber(Infinity)).toBe('-');
  });
});

describe('formatCurrency / formatInches / formatDate', () => {
  it('uses the rupee sign with Indian grouping', () => {
    expect(formatCurrency(123456.5)).toBe('\u20B91,23,456.50');
    expect(formatCurrency(-500)).toBe('-\u20B9500.00');
  });
  it('formats inches without trailing zeros', () => {
    expect(formatInches(48.5)).toBe('48.5"');
    expect(formatInches(60)).toBe('60"');
  });
  it('formats dates as dd/mm/yyyy', () => {
    expect(formatDate(new Date(2026, 11, 8))).toBe('08/12/2026');
    expect(formatDate('not a date')).toBe('-');
  });
});

describe('parseDecimal', () => {
  it.each([
    ['36', 36],
    ['36.5', 36.5],
    ['36,5', 36.5],
    ['.5', 0.5],
    [' 12 ', 12],
    ['36.', 36],
  ])('parses %p', (text, expected) => {
    expect(parseDecimal(text)).toBe(expected);
  });
  it.each([[''], ['abc'], ['1.2.3'], ['--1'], ['1e5']])('rejects %p', text => {
    expect(parseDecimal(text)).toBeNull();
  });
});
