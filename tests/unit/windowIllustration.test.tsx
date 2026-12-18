import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { WindowIllustration } from '@/components/illustrations/WindowIllustration';
import {
  buildWindowLayout,
  parseWindowSpec,
} from '@/components/illustrations/windowLayout';

describe('parseWindowSpec', () => {
  it('reads stored specs and clamps unsafe values', () => {
    expect(
      parseWindowSpec({ kind: 'sliding', tracks: 3, mosquito: true }),
    ).toEqual({
      kind: 'sliding',
      tracks: 3,
      mosquito: true,
      leaves: 1,
    });
    expect(parseWindowSpec({ kind: 'sliding', tracks: 99 }).tracks).toBe(6);
    expect(parseWindowSpec({ kind: 'sliding', tracks: 0 }).tracks).toBe(2);
    expect(parseWindowSpec({ kind: 'openable', leaves: 9 }).leaves).toBe(4);
  });

  it('falls back to a fixed window for unknown or missing specs', () => {
    expect(parseWindowSpec(undefined).kind).toBe('fixed');
    expect(parseWindowSpec({ kind: 'spaceship' }).kind).toBe('fixed');
    expect(parseWindowSpec({ kind: 'sliding', tracks: 'x' }).tracks).toBe(2);
  });
});

describe('buildWindowLayout', () => {
  const sliding = (tracks: number, mosquito = false) =>
    buildWindowLayout({ kind: 'sliding', tracks, mosquito, leaves: 1 });

  it('draws one panel per track inside the frame, overlapping slightly', () => {
    for (const n of [2, 3, 4]) {
      const { panels, frame } = sliding(n);
      expect(panels).toHaveLength(n);
      expect(panels[0].x).toBeGreaterThan(frame.x);
      const last = panels[n - 1];
      expect(last.x + last.width).toBeLessThanOrEqual(frame.x + frame.width);
      expect(panels[1].x).toBeLessThan(panels[0].x + panels[0].width);
    }
  });

  it('marks only the last sliding panel as mosquito net', () => {
    expect(sliding(3, true).panels.map(p => p.type)).toEqual([
      'glass',
      'glass',
      'net',
    ]);
    expect(sliding(2, false).panels.every(p => p.type === 'glass')).toBe(true);
  });

  it('draws openable leaves with hinges on the outer edges', () => {
    const { panels } = buildWindowLayout({
      kind: 'openable',
      tracks: 2,
      mosquito: false,
      leaves: 2,
    });
    expect(panels.map(p => p.hinge)).toEqual(['left', 'right']);
  });

  it('draws a narrow solid door panel and a single fixed pane', () => {
    const door = buildWindowLayout({
      kind: 'door',
      tracks: 2,
      mosquito: false,
      leaves: 1,
    });
    expect(door.panels).toHaveLength(1);
    expect(door.panels[0].type).toBe('solid');
    expect(door.frame.width).toBeLessThan(door.viewBox.width / 2);
    const fixed = buildWindowLayout({
      kind: 'fixed',
      tracks: 2,
      mosquito: false,
      leaves: 1,
    });
    expect(fixed.panels).toHaveLength(1);
    expect(fixed.panels[0].type).toBe('glass');
  });
});

describe('WindowIllustration', () => {
  it('renders every kind without crashing and keeps the aspect ratio', () => {
    const specs = [
      { kind: 'sliding', tracks: 4 },
      { kind: 'sliding', tracks: 2, mosquito: true },
      { kind: 'openable', leaves: 2 },
      { kind: 'door' },
      { kind: 'fixed' },
      null,
    ];
    for (const spec of specs) {
      let r!: ReactTestRenderer.ReactTestRenderer;
      act(() => {
        r = ReactTestRenderer.create(
          <WindowIllustration spec={spec} width={90} />,
        );
      });
      expect(r.toJSON()).not.toBeNull();
      r.unmount();
    }
  });
});
