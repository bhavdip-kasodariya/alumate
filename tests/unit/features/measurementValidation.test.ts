import { MEASUREMENT_LIMITS } from '@/constants/measurement';
import { validateMeasurements } from '@/features/calculator/measurementValidation';

const ok = { length: 48, height: 60, qty: 2 };

describe('validateMeasurements', () => {
  it('accepts normal values and decimals', () => {
    expect(validateMeasurements(ok)).toEqual({});
    expect(validateMeasurements({ ...ok, length: 47.5 })).toEqual({});
  });

  it('flags blank fields as required', () => {
    const e = validateMeasurements({ length: null, height: null, qty: null });
    expect(Object.keys(e).sort()).toEqual(['height', 'length', 'qty']);
    expect(e.length?.key).toBe('validation.required');
  });

  it('enforces the size range', () => {
    expect(validateMeasurements({ ...ok, length: 0 }).length?.key).toBe(
      'validation.minValue',
    );
    expect(
      validateMeasurements({ ...ok, height: MEASUREMENT_LIMITS.sizeMax + 1 })
        .height?.key,
    ).toBe('validation.maxValue');
    expect(
      validateMeasurements({ ...ok, length: MEASUREMENT_LIMITS.sizeMax }),
    ).toEqual({});
  });

  it('requires a whole-number quantity within range', () => {
    expect(validateMeasurements({ ...ok, qty: 1.5 }).qty?.key).toBe(
      'validation.invalidNumber',
    );
    expect(validateMeasurements({ ...ok, qty: 0 }).qty?.key).toBe(
      'validation.minValue',
    );
    expect(validateMeasurements({ ...ok, qty: NaN }).qty?.key).toBe(
      'validation.invalidNumber',
    );
  });
});
