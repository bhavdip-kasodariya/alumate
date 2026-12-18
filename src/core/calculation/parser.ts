/**
 * Parser for the restricted Excel formula subset used by the workbook:
 *   numbers, cell references (A1), ranges (A1:B2), + - * /, unary minus,
 *   comparisons (< <= > >= = <>), parentheses and the functions IF, CEILING, SUM.
 * Anything else is rejected. Formulas are never executed as JavaScript.
 */

export type Expr =
  | { kind: 'num'; value: number }
  | { kind: 'ref'; address: string }
  | { kind: 'range'; from: string; to: string }
  | { kind: 'neg'; operand: Expr }
  | { kind: 'bin'; op: BinaryOp; left: Expr; right: Expr }
  | { kind: 'call'; name: FunctionName; args: Expr[] };

export type BinaryOp =
  | '+'
  | '-'
  | '*'
  | '/'
  | '<'
  | '<='
  | '>'
  | '>='
  | '='
  | '<>';
export type FunctionName = 'IF' | 'CEILING' | 'SUM';

/** Allowed argument counts per function: [min, max]. */
export const FUNCTIONS: Record<FunctionName, [number, number]> = {
  IF: [3, 3],
  CEILING: [2, 2],
  SUM: [1, 255],
};

type Token =
  | { t: 'num'; v: number }
  | { t: 'ref'; v: string }
  | { t: 'name'; v: string }
  | { t: 'op'; v: string };

const TOKEN_PATTERN =
  /\s*(?:(\d+\.?\d*|\.\d+)|([A-Z]{1,3}[1-9]\d*)(?![A-Za-z0-9_(])|([A-Za-z][A-Za-z0-9_.]*)|(<=|>=|<>|[-+*/(),:<>=]))/y;

export class FormulaSyntaxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FormulaSyntaxError';
  }
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let pos = 0;
  while (pos < text.length) {
    if (/^\s+$/.test(text.slice(pos))) {
      break;
    }
    TOKEN_PATTERN.lastIndex = pos;
    const m = TOKEN_PATTERN.exec(text);
    if (!m) {
      throw new FormulaSyntaxError(
        `Unexpected character "${text[pos]}" at position ${pos}`,
      );
    }
    pos = TOKEN_PATTERN.lastIndex;
    if (m[1] !== undefined) {
      tokens.push({ t: 'num', v: Number(m[1]) });
    } else if (m[2] !== undefined) {
      tokens.push({ t: 'ref', v: m[2] });
    } else if (m[3] !== undefined) {
      tokens.push({ t: 'name', v: m[3].toUpperCase() });
    } else {
      tokens.push({ t: 'op', v: m[4] });
    }
  }
  return tokens;
}

const COMPARISON = new Set(['<', '<=', '>', '>=', '=', '<>']);

class Parser {
  private i = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): Expr {
    const expr = this.comparison();
    if (this.i < this.tokens.length) {
      throw new FormulaSyntaxError(`Unexpected "${this.describe()}"`);
    }
    return expr;
  }

  private describe(): string {
    const tok = this.tokens[this.i];
    return tok ? String(tok.v) : 'end of formula';
  }

  private peekOp(): string | undefined {
    const tok = this.tokens[this.i];
    return tok && tok.t === 'op' ? tok.v : undefined;
  }

  private expectOp(op: string): void {
    if (this.peekOp() !== op) {
      throw new FormulaSyntaxError(
        `Expected "${op}" but found "${this.describe()}"`,
      );
    }
    this.i += 1;
  }

  // comparison (lowest precedence) -> additive -> multiplicative -> unary -> primary
  private comparison(): Expr {
    let left = this.additive();
    for (let op = this.peekOp(); op && COMPARISON.has(op); op = this.peekOp()) {
      this.i += 1;
      left = { kind: 'bin', op: op as BinaryOp, left, right: this.additive() };
    }
    return left;
  }

  private additive(): Expr {
    let left = this.multiplicative();
    for (let op = this.peekOp(); op === '+' || op === '-'; op = this.peekOp()) {
      this.i += 1;
      left = { kind: 'bin', op, left, right: this.multiplicative() };
    }
    return left;
  }

  private multiplicative(): Expr {
    let left = this.unary();
    for (let op = this.peekOp(); op === '*' || op === '/'; op = this.peekOp()) {
      this.i += 1;
      left = { kind: 'bin', op, left, right: this.unary() };
    }
    return left;
  }

  private unary(): Expr {
    const op = this.peekOp();
    if (op === '-') {
      this.i += 1;
      return { kind: 'neg', operand: this.unary() };
    }
    if (op === '+') {
      this.i += 1;
      return this.unary();
    }
    return this.primary();
  }

  private primary(): Expr {
    const tok = this.tokens[this.i];
    if (!tok) {
      throw new FormulaSyntaxError('Formula ended unexpectedly');
    }
    this.i += 1;
    if (tok.t === 'num') {
      return { kind: 'num', value: tok.v };
    }
    if (tok.t === 'ref') {
      if (this.peekOp() === ':') {
        this.i += 1;
        const end = this.tokens[this.i];
        if (!end || end.t !== 'ref') {
          throw new FormulaSyntaxError('Range must end with a cell reference');
        }
        this.i += 1;
        return { kind: 'range', from: tok.v, to: end.v };
      }
      return { kind: 'ref', address: tok.v };
    }
    if (tok.t === 'name') {
      return this.call(tok.v);
    }
    if (tok.v === '(') {
      const inner = this.comparison();
      this.expectOp(')');
      return inner;
    }
    throw new FormulaSyntaxError(`Unexpected "${tok.v}"`);
  }

  private call(name: string): Expr {
    if (!Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) {
      throw new FormulaSyntaxError(`Unsupported function ${name}`);
    }
    const fn = name as FunctionName;
    this.expectOp('(');
    const args: Expr[] = [];
    if (this.peekOp() !== ')') {
      args.push(this.comparison());
      while (this.peekOp() === ',') {
        this.i += 1;
        args.push(this.comparison());
      }
    }
    this.expectOp(')');
    const [min, max] = FUNCTIONS[fn];
    if (args.length < min || args.length > max) {
      throw new FormulaSyntaxError(
        `${fn} takes ${min === max ? min : `${min}-${max}`} argument(s), got ${
          args.length
        }`,
      );
    }
    return { kind: 'call', name: fn, args };
  }
}

/** Parse a formula (without the leading '='). Throws FormulaSyntaxError. */
export function parseFormula(text: string): Expr {
  return new Parser(tokenize(text)).parse();
}
