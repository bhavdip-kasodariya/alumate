/** A1-style cell address helpers. */

const ADDRESS = /^([A-Z]{1,3})([1-9]\d*)$/;

export function columnToIndex(letters: string): number {
  let n = 0;
  for (const ch of letters) {
    n = n * 26 + (ch.charCodeAt(0) - 64);
  }
  return n;
}

export function indexToColumn(index: number): string {
  let n = index;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function parseAddress(address: string): { col: number; row: number } {
  const m = ADDRESS.exec(address);
  if (!m) {
    throw new Error(`Invalid cell address "${address}"`);
  }
  return { col: columnToIndex(m[1]), row: Number(m[2]) };
}

export function isAddress(value: string): boolean {
  return ADDRESS.test(value);
}

export function makeAddress(col: number, row: number): string {
  return `${indexToColumn(col)}${row}`;
}

/** All addresses in the rectangle between two corners (inclusive), row by row. */
export function expandRange(from: string, to: string): string[] {
  const a = parseAddress(from);
  const b = parseAddress(to);
  const out: string[] = [];
  for (let row = Math.min(a.row, b.row); row <= Math.max(a.row, b.row); row++) {
    for (
      let col = Math.min(a.col, b.col);
      col <= Math.max(a.col, b.col);
      col++
    ) {
      out.push(makeAddress(col, row));
    }
  }
  return out;
}
