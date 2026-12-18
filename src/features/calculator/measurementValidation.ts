import { MEASUREMENT_LIMITS } from '@/constants/measurement';

export interface MeasurementValues {
  length: number | null;
  height: number | null;
  qty: number | null;
}

export type MeasurementErrorKey =
  | 'validation.required'
  | 'validation.invalidNumber'
  | 'validation.minValue'
  | 'validation.maxValue';

export interface FieldError {
  key: MeasurementErrorKey;
  /** Values for the translation placeholders ({{min}}, {{max}}). */
  params?: { min?: number; max?: number };
}

export type MeasurementErrors = Partial<
  Record<keyof MeasurementValues, FieldError>
>;

function check(
  value: number | null,
  min: number,
  max: number,
  integer: boolean,
): FieldError | undefined {
  if (value === null) {
    return { key: 'validation.required' };
  }
  if (!Number.isFinite(value) || (integer && !Number.isInteger(value))) {
    return { key: 'validation.invalidNumber' };
  }
  if (value < min) {
    return { key: 'validation.minValue', params: { min } };
  }
  if (value > max) {
    return { key: 'validation.maxValue', params: { max } };
  }
  return undefined;
}

/** Validate one window/door item. Empty object = valid. */
export function validateMeasurements(v: MeasurementValues): MeasurementErrors {
  const { sizeMin, sizeMax, qtyMin, qtyMax } = MEASUREMENT_LIMITS;
  const errors: MeasurementErrors = {};
  const length = check(v.length, sizeMin, sizeMax, false);
  const height = check(v.height, sizeMin, sizeMax, false);
  const qty = check(v.qty, qtyMin, qtyMax, true);
  if (length) {
    errors.length = length;
  }
  if (height) {
    errors.height = height;
  }
  if (qty) {
    errors.qty = qty;
  }
  return errors;
}
