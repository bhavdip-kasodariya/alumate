import { CompiledRule } from './compile';
import { evaluate, toCellValue } from './evaluate';
import {
  CalculationInputError,
  CalculationRequest,
  CalculationResult,
  CellValue,
} from './types';

function assertFiniteNumber(address: string, value: number): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new CalculationInputError(`${address} must be a finite number`);
  }
}

/** Parameter values used for a calculation: rule defaults plus validated overrides. */
export function resolveParameters(
  rule: CompiledRule,
  overrides: Record<string, number> = {},
): Record<string, number> {
  const resolved: Record<string, number> = {};
  for (const p of rule.definition.parameters) {
    resolved[p.cell] = p.default;
  }
  for (const [cell, value] of Object.entries(overrides)) {
    if (!rule.parameterCells.has(cell)) {
      throw new CalculationInputError(
        `${cell} is not a parameter of this rule`,
      );
    }
    assertFiniteNumber(cell, value);
    resolved[cell] = value;
  }
  return resolved;
}

/**
 * Evaluate a rule like the Excel sheet: blank cells read as 0, every formula cell is
 * computed once in dependency order, errors (#DIV/0! ...) propagate as values.
 * Pure and deterministic; no rounding is applied (display formatting is separate).
 */
export function calculate(
  rule: CompiledRule,
  request: CalculationRequest,
): CalculationResult {
  const parameters = resolveParameters(rule, request.parameters);
  const constants = new Map<string, number>(Object.entries(parameters));
  for (const [address, value] of Object.entries(request.inputs)) {
    if (!rule.inputCells.has(address)) {
      throw new CalculationInputError(
        `${address} is not an input cell of this rule`,
      );
    }
    assertFiniteNumber(address, value);
    constants.set(address, value);
  }

  const values: Record<string, CellValue> = {};
  const lookup = (address: string): CellValue => {
    const computed = values[address];
    if (computed !== undefined) {
      return computed;
    }
    return constants.get(address) ?? 0; // blank cell
  };
  for (const address of rule.order) {
    values[address] = toCellValue(evaluate(rule.asts[address], lookup));
  }
  return { values, parameters };
}
