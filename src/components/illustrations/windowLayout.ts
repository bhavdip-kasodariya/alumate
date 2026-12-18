/**
 * Geometry for the parametric window/door drawing. Pure (no React) so it can be tested.
 * One drawing function covers every design: the database stores only a small spec per design,
 * e.g. {"kind":"sliding","tracks":3,"mosquito":true}.
 */
export type WindowKind = 'sliding' | 'openable' | 'door' | 'fixed';

export interface WindowSpec {
  kind: WindowKind;
  /** sliding: number of tracks (rails), 2-6 */
  tracks: number;
  /** sliding: the last track carries a mosquito net */
  mosquito: boolean;
  /** openable: number of leaves, 1-4 */
  leaves: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Panel extends Rect {
  /** 'glass' | 'net' | 'solid' (door panel) */
  type: 'glass' | 'net' | 'solid';
  /** Openable leaves: which side the hinge is on. */
  hinge?: 'left' | 'right';
}

export interface WindowLayout {
  viewBox: { width: number; height: number };
  frame: Rect;
  panels: Panel[];
  /** Sliding: direction arrows as [x1,y1,x2,y2] segments. */
  arrows: Array<[number, number, number, number]>;
}

const VIEW_W = 120;
const VIEW_H = 90;
const FRAME = 5; // frame thickness

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** Read the stored `illustration` JSON safely; unknown or missing values fall back to a fixed window. */
export function parseWindowSpec(
  raw: Record<string, unknown> | null | undefined,
): WindowSpec {
  const kind = raw?.kind;
  const num = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : fallback;
  return {
    kind:
      kind === 'sliding' ||
      kind === 'openable' ||
      kind === 'door' ||
      kind === 'fixed'
        ? kind
        : 'fixed',
    tracks: clamp(num(raw?.tracks, 2), 2, 6),
    mosquito: raw?.mosquito === true,
    leaves: clamp(num(raw?.leaves, 1), 1, 4),
  };
}

export function buildWindowLayout(spec: WindowSpec): WindowLayout {
  if (spec.kind === 'door') {
    const w = 52;
    const frame = { x: (VIEW_W - w) / 2, y: 3, width: w, height: VIEW_H - 3 };
    const inner = inset(frame, FRAME);
    return {
      viewBox: { width: VIEW_W, height: VIEW_H },
      frame,
      panels: [{ ...inner, type: 'solid' }],
      arrows: [],
    };
  }

  const frame = { x: 6, y: 6, width: VIEW_W - 12, height: VIEW_H - 12 };
  const inner = inset(frame, FRAME);

  if (spec.kind === 'sliding') {
    const n = spec.tracks;
    const overlap = 3;
    const panelW = (inner.width + overlap * (n - 1)) / n;
    const step = panelW - overlap;
    const panels: Panel[] = Array.from({ length: n }, (_, i) => ({
      x: inner.x + i * step,
      y: inner.y,
      width: panelW,
      height: inner.height,
      type: spec.mosquito && i === n - 1 ? 'net' : 'glass',
    }));
    const midY = inner.y + inner.height / 2;
    const arrows: WindowLayout['arrows'] = [
      [inner.x + 6, midY, inner.x + 18, midY],
      [inner.x + inner.width - 6, midY, inner.x + inner.width - 18, midY],
    ];
    return {
      viewBox: { width: VIEW_W, height: VIEW_H },
      frame,
      panels,
      arrows,
    };
  }

  if (spec.kind === 'openable') {
    const n = spec.leaves;
    const leafW = inner.width / n;
    const panels: Panel[] = Array.from({ length: n }, (_, i) => ({
      x: inner.x + i * leafW,
      y: inner.y,
      width: leafW,
      height: inner.height,
      type: 'glass',
      // Leaves hinge on the outer edges; with an odd count the last one hinges right.
      hinge: i < n / 2 ? 'left' : 'right',
    }));
    return {
      viewBox: { width: VIEW_W, height: VIEW_H },
      frame,
      panels,
      arrows: [],
    };
  }

  return {
    viewBox: { width: VIEW_W, height: VIEW_H },
    frame,
    panels: [{ ...inner, type: 'glass' }],
    arrows: [],
  };
}

function inset(r: Rect, by: number): Rect {
  return {
    x: r.x + by,
    y: r.y + by,
    width: r.width - 2 * by,
    height: r.height - 2 * by,
  };
}
