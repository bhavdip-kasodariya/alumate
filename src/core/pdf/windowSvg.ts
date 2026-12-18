import {
  buildWindowLayout,
  parseWindowSpec,
} from '@/components/illustrations/windowLayout';

const FRAME = '#12304A';
const GLASS = '#DCEBF5';
const GLASS_NET = '#EEF3F6';
const SOLID = '#C9D6E0';
const NET_LINE = '#0D9488';

const n = (v: number) => Number(v.toFixed(2));

/**
 * The same window/door drawing as the app screens, as a self-contained SVG string for the PDF.
 * Uses the shared geometry (windowLayout.ts), so a new design needs no new artwork.
 */
export function windowSvgMarkup(
  illustration: Record<string, unknown> | null | undefined,
  widthPx = 70,
): string {
  const spec = parseWindowSpec(illustration);
  const { viewBox, frame, panels, arrows } = buildWindowLayout(spec);
  const height = n((widthPx * viewBox.height) / viewBox.width);
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${height}" viewBox="0 0 ${viewBox.width} ${viewBox.height}">`,
    `<rect x="${n(frame.x)}" y="${n(frame.y)}" width="${n(
      frame.width,
    )}" height="${n(frame.height)}" rx="2" fill="${FRAME}"/>`,
  ];
  for (const p of panels) {
    const fill =
      p.type === 'net' ? GLASS_NET : p.type === 'solid' ? SOLID : GLASS;
    parts.push(
      `<rect x="${n(p.x)}" y="${n(p.y)}" width="${n(p.width)}" height="${n(
        p.height,
      )}" fill="${fill}" stroke="#FFFFFF" stroke-width="1.2"/>`,
    );
    if (p.type === 'net') {
      const step = 6;
      for (let d = step; d < p.width + p.height; d += step) {
        const x1 = p.x + Math.max(0, d - p.height);
        const y1 = p.y + Math.min(d, p.height);
        const x2 = p.x + Math.min(d, p.width);
        const y2 = p.y + Math.max(0, d - p.width);
        parts.push(
          `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(
            y2,
          )}" stroke="${NET_LINE}" stroke-width="0.6" opacity="0.55"/>`,
        );
      }
    }
    if (p.hinge) {
      const hx = p.hinge === 'left' ? p.x + 1 : p.x + p.width - 1;
      const tx = p.hinge === 'left' ? p.x + p.width - 2 : p.x + 2;
      parts.push(
        `<g stroke="${FRAME}" stroke-width="0.8" opacity="0.6"><line x1="${n(
          hx,
        )}" y1="${n(p.y + 1)}" x2="${n(tx)}" y2="${n(
          p.y + p.height / 2,
        )}"/><line x1="${n(hx)}" y1="${n(p.y + p.height - 1)}" x2="${n(
          tx,
        )}" y2="${n(p.y + p.height / 2)}"/></g>`,
      );
    }
  }
  for (const [x1, y1, x2, y2] of arrows) {
    parts.push(
      `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(
        y2,
      )}" stroke="#0A6B63" stroke-width="1.4" stroke-linecap="round"/>`,
    );
  }
  if (spec.kind === 'door') {
    const p = panels[0];
    parts.push(
      `<circle cx="${n(p.x + p.width - 6)}" cy="${n(
        p.y + p.height / 2,
      )}" r="2.2" fill="${FRAME}"/>`,
    );
  }
  parts.push('</svg>');
  return parts.join('');
}
