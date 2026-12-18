import React, { useMemo } from 'react';
import Svg, { Circle, G, Line, Rect } from 'react-native-svg';
import { colors } from '@/theme/colors';
import { buildWindowLayout, parseWindowSpec, type Panel } from './windowLayout';

export interface WindowIllustrationProps {
  /** The design's stored illustration JSON, e.g. {kind:'sliding', tracks:3}. */
  spec?: Record<string, unknown> | null;
  /** Width in px; height follows the drawing's aspect ratio. */
  width?: number;
  accessibilityLabel?: string;
}

const GLASS = '#DCEBF5';
const GLASS_NET = '#EEF3F6';
const LINE = colors.primary;

function Net({ p }: { p: Panel }) {
  // Diagonal hatching clipped by simple geometry: short lines across the panel.
  const lines = [];
  const step = 6;
  for (let d = step; d < p.width + p.height; d += step) {
    const x1 = p.x + Math.max(0, d - p.height);
    const y1 = p.y + Math.min(d, p.height);
    const x2 = p.x + Math.min(d, p.width);
    const y2 = p.y + Math.max(0, d - p.width);
    lines.push(
      <Line
        key={d}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={colors.secondary}
        strokeWidth={0.6}
        opacity={0.55}
      />,
    );
  }
  return <G>{lines}</G>;
}

/**
 * One reusable drawing for every window and door design (sliding with 2-6 tracks and optional
 * mosquito net, openable, door, fixed). Driven only by the design's stored spec.
 */
export function WindowIllustration({
  spec,
  width = 120,
  accessibilityLabel,
}: WindowIllustrationProps) {
  const layout = useMemo(
    () => buildWindowLayout(parseWindowSpec(spec)),
    [spec],
  );
  const { viewBox, frame, panels, arrows } = layout;
  const height = (width * viewBox.height) / viewBox.width;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      accessible={Boolean(accessibilityLabel)}
    >
      <Rect
        x={frame.x}
        y={frame.y}
        width={frame.width}
        height={frame.height}
        rx={2}
        fill={LINE}
      />
      {panels.map((p, i) => (
        <G key={i}>
          <Rect
            x={p.x}
            y={p.y}
            width={p.width}
            height={p.height}
            fill={
              p.type === 'net'
                ? GLASS_NET
                : p.type === 'solid'
                ? '#C9D6E0'
                : GLASS
            }
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
          {p.type === 'net' ? <Net p={p} /> : null}
          {p.hinge ? (
            <G stroke={LINE} strokeWidth={0.8} opacity={0.6}>
              <Line
                x1={p.hinge === 'left' ? p.x + 1 : p.x + p.width - 1}
                y1={p.y + 1}
                x2={p.hinge === 'left' ? p.x + p.width - 2 : p.x + 2}
                y2={p.y + p.height / 2}
              />
              <Line
                x1={p.hinge === 'left' ? p.x + 1 : p.x + p.width - 1}
                y1={p.y + p.height - 1}
                x2={p.hinge === 'left' ? p.x + p.width - 2 : p.x + 2}
                y2={p.y + p.height / 2}
              />
            </G>
          ) : null}
        </G>
      ))}
      {arrows.map(([x1, y1, x2, y2], i) => (
        <Line
          key={`a${i}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={colors.secondaryDark}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      ))}
      {parseWindowSpec(spec).kind === 'door' ? (
        <Circle
          cx={panels[0].x + panels[0].width - 6}
          cy={panels[0].y + panels[0].height / 2}
          r={2.2}
          fill={LINE}
        />
      ) : null}
    </Svg>
  );
}
