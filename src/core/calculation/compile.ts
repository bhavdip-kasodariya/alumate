import { expandRange, isAddress } from './cells';
import { Expr, FormulaSyntaxError, parseFormula } from './parser';
import { RuleDefinition, RuleIssue, RuleValidationError } from './types';

export interface CompiledRule {
  definition: RuleDefinition;
  /** Formula cells in dependency order (a cell always comes after the cells it reads). */
  order: string[];
  asts: Record<string, Expr>;
  /** Cells the user may supply: block rows x (length, height, qty). */
  inputCells: Set<string>;
  parameterCells: Set<string>;
}

function collectRefs(expr: Expr, out: Set<string>): void {
  switch (expr.kind) {
    case 'ref':
      out.add(expr.address);
      break;
    case 'range':
      expandRange(expr.from, expr.to).forEach(a => out.add(a));
      break;
    case 'neg':
      collectRefs(expr.operand, out);
      break;
    case 'bin':
      collectRefs(expr.left, out);
      collectRefs(expr.right, out);
      break;
    case 'call':
      expr.args.forEach(arg => collectRefs(arg, out));
      break;
    default:
      break;
  }
}

export function inputCellsOf(def: RuleDefinition): Set<string> {
  const cells = new Set<string>();
  const { length, height, qty } = def.inputColumns;
  for (const block of def.blocks) {
    for (let row = block.firstRow; row <= block.lastRow; row++) {
      [length, height, qty].forEach(col => cells.add(`${col}${row}`));
    }
  }
  return cells;
}

/**
 * Validate and prepare a rule: syntax, supported operations, reference sanity,
 * duplicate definitions and circular dependencies. Throws RuleValidationError listing every
 * problem found, so an invalid rule can never be activated.
 */
export function compileRule(def: RuleDefinition): CompiledRule {
  const issues: RuleIssue[] = [];
  const inputCells = inputCellsOf(def);
  const parameterCells = new Set(def.parameters.map(p => p.cell));
  const formulaCells = new Set(Object.keys(def.formulas));

  if (def.blocks.length === 0) {
    issues.push({ message: 'Rule has no input blocks' });
  }
  for (const block of def.blocks) {
    if (block.firstRow > block.lastRow) {
      issues.push({
        message: `Block "${block.label}" has an invalid row range`,
      });
    } else if (
      block.maxItems !== undefined &&
      (!Number.isInteger(block.maxItems) ||
        block.maxItems < 1 ||
        block.maxItems > block.lastRow - block.firstRow + 1)
    ) {
      issues.push({
        message: `Block "${block.label}": maxItems must be a whole number from 1 to its row count`,
      });
    }
  }
  for (const p of def.parameters) {
    if (!isAddress(p.cell)) {
      issues.push({ cell: p.cell, message: 'Invalid parameter cell address' });
    } else if (formulaCells.has(p.cell) || inputCells.has(p.cell)) {
      issues.push({
        cell: p.cell,
        message: 'Parameter cell is also a formula or input cell',
      });
    }
    if (!Number.isFinite(p.default)) {
      issues.push({
        cell: p.cell,
        message: 'Parameter default must be a number',
      });
    }
  }
  for (const cell of formulaCells) {
    if (inputCells.has(cell)) {
      issues.push({ cell, message: 'Formula overwrites an input cell' });
    }
  }

  const asts: Record<string, Expr> = {};
  const deps: Record<string, string[]> = {};
  for (const [cell, text] of Object.entries(def.formulas)) {
    if (!isAddress(cell)) {
      issues.push({ cell, message: 'Invalid formula cell address' });
      continue;
    }
    try {
      const ast = parseFormula(text);
      asts[cell] = ast;
      const refs = new Set<string>();
      collectRefs(ast, refs);
      deps[cell] = [...refs].filter(r => formulaCells.has(r));
    } catch (e) {
      const message =
        e instanceof FormulaSyntaxError ? e.message : 'Unreadable formula';
      issues.push({ cell, message });
    }
  }

  // Topological order (iterative depth-first search) with cycle detection.
  const order: string[] = [];
  const state: Record<string, 1 | 2> = {}; // 1 = visiting, 2 = done
  for (const start of Object.keys(asts)) {
    if (state[start] === 2) {
      continue;
    }
    const stack: Array<{ cell: string; next: number }> = [
      { cell: start, next: 0 },
    ];
    state[start] = 1;
    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const list = deps[frame.cell] ?? [];
      if (frame.next < list.length) {
        const dep = list[frame.next];
        frame.next += 1;
        if (!(dep in asts)) {
          continue; // dependency with an invalid formula; already reported
        }
        if (state[dep] === 1) {
          issues.push({
            cell: frame.cell,
            message: `Circular reference involving ${dep}`,
          });
        } else if (state[dep] !== 2) {
          state[dep] = 1;
          stack.push({ cell: dep, next: 0 });
        }
      } else {
        state[frame.cell] = 2;
        order.push(frame.cell);
        stack.pop();
      }
    }
  }

  if (issues.length > 0) {
    throw new RuleValidationError(issues);
  }
  return { definition: def, order, asts, inputCells, parameterCells };
}
