import { expandRange } from './cells';
import { Expr } from './parser';
import { CalcError, CellValue } from './types';

/** Internal value: comparisons produce booleans (TRUE = 1, FALSE = 0 in arithmetic). */
type Value = number | boolean | CalcError;

export type CellLookup = (address: string) => CellValue;

function isError(v: Value): v is CalcError {
  return typeof v === 'string';
}

function toNumber(v: Value): number | CalcError {
  if (isError(v)) {
    return v;
  }
  return typeof v === 'boolean' ? (v ? 1 : 0) : v;
}

/**
 * Excel CEILING(number, significance) for the cases the workbook uses, following Excel rules:
 * a positive number with a negative significance is #NUM!; a negative number with a positive
 * significance rounds toward zero (CEILING(-4.375, 3) = -3); significance 0 gives 0.
 */
function ceiling(x: number, significance: number): CellValue {
  if (significance === 0) {
    return 0;
  }
  if (x > 0 && significance < 0) {
    return '#NUM!';
  }
  return Math.ceil(x / significance) * significance;
}

function sum(args: Expr[], lookup: CellLookup): Value {
  let total = 0;
  for (const arg of args) {
    if (arg.kind === 'range') {
      for (const address of expandRange(arg.from, arg.to)) {
        const v = lookup(address);
        if (isError(v)) {
          return v;
        }
        total += v;
      }
    } else {
      const v = toNumber(evaluate(arg, lookup));
      if (isError(v)) {
        return v;
      }
      total += v;
    }
  }
  return total;
}

function compare(op: string, a: number, b: number): boolean {
  switch (op) {
    case '<':
      return a < b;
    case '<=':
      return a <= b;
    case '>':
      return a > b;
    case '>=':
      return a >= b;
    case '=':
      return a === b;
    default:
      return a !== b; // '<>'
  }
}

export function evaluate(expr: Expr, lookup: CellLookup): Value {
  switch (expr.kind) {
    case 'num':
      return expr.value;
    case 'ref':
      return lookup(expr.address);
    case 'range':
      return '#VALUE!'; // a range used as a plain value
    case 'neg': {
      const v = toNumber(evaluate(expr.operand, lookup));
      return isError(v) ? v : -v;
    }
    case 'bin': {
      const left = toNumber(evaluate(expr.left, lookup));
      if (isError(left)) {
        return left;
      }
      const right = toNumber(evaluate(expr.right, lookup));
      if (isError(right)) {
        return right;
      }
      switch (expr.op) {
        case '+':
          return left + right;
        case '-':
          return left - right;
        case '*':
          return left * right;
        case '/':
          return right === 0 ? '#DIV/0!' : left / right;
        default:
          return compare(expr.op, left, right);
      }
    }
    case 'call': {
      if (expr.name === 'SUM') {
        return sum(expr.args, lookup);
      }
      if (expr.name === 'CEILING') {
        const x = toNumber(evaluate(expr.args[0], lookup));
        if (isError(x)) {
          return x;
        }
        const s = toNumber(evaluate(expr.args[1], lookup));
        return isError(s) ? s : ceiling(x, s);
      }
      // IF evaluates only the branch that is taken, like Excel.
      const cond = toNumber(evaluate(expr.args[0], lookup));
      if (isError(cond)) {
        return cond;
      }
      return evaluate(cond !== 0 ? expr.args[1] : expr.args[2], lookup);
    }
  }
}

/** Final cell value: a boolean result (TRUE/FALSE) is stored as 1/0. */
export function toCellValue(v: Value): CellValue {
  return toNumber(v);
}
