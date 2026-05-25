import React from 'react';
import Svg, { Circle, Rect, Line, Ellipse, G } from 'react-native-svg';
import { colors } from './gildedAge';

/* ── Brass Screw rivet (12×12) ── */
export function BrassScrew() {
  return (
    <Svg width={12} height={12} viewBox="0 0 12 12">
      <Circle cx={6} cy={6} r={5} fill={colors.brass} />
      <Circle cx={6} cy={6} r={2} fill={colors.screenBg} />
    </Svg>
  );
}

/* ── Brass rule divider (flexible width, 5px tall) ── */
export function BrassRule({ width = 340 }: { width?: number }) {
  const hw = width / 2;
  return (
    <Svg width={width} height={5} viewBox={`0 0 ${width} 5`}>
      <Line x1={4} y1={2.5} x2={width - 4} y2={2.5} stroke={colors.brass} strokeWidth={1} />
      <Ellipse cx={2} cy={2.5} rx={2} ry={2.5} fill={colors.brass} />
      <Ellipse cx={width - 2} cy={2.5} rx={2} ry={2.5} fill={colors.brass} />
    </Svg>
  );
}

/* ── Perforation strip (flexible width, 8px tall) ── */
export function PerforationStrip({ width = 340, dotCount = 12 }: { width?: number; dotCount?: number }) {
  const spacing = width / (dotCount + 1);
  const dots = Array.from({ length: dotCount }, (_, i) => {
    const cx = spacing * (i + 1);
    return <Circle key={i} cx={cx} cy={4} r={1.5} fill={colors.cream} />;
  });
  return (
    <Svg width={width} height={8} viewBox={`0 0 ${width} 8`}>
      {dots}
    </Svg>
  );
}

/* ── Corner bracket (14×14, L-shape) ── */
export function CornerBracket({
  variant = 'tl',
  size = 14,
}: {
  variant?: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
}) {
  const arm = size - 2;
  let transform = '';
  if (variant === 'tr') transform = `scale(-1, 1) translate(-${size}, 0)`;
  if (variant === 'bl') transform = `scale(1, -1) translate(0, -${size})`;
  if (variant === 'br') transform = `scale(-1, -1) translate(-${size}, -${size})`;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <G transform={transform || undefined}>
        <Line x1={arm} y1={1.5} x2={1.5} y2={1.5} stroke={colors.brass} strokeWidth={1.5} />
        <Line x1={1.5} y1={1.5} x2={1.5} y2={arm} stroke={colors.brass} strokeWidth={1.5} />
      </G>
    </Svg>
  );
}

/* ── Ledger paper background ── */
export function LedgerPaper({ width = 360, height = 120, lineCount = 9 }: { width?: number; height?: number; lineCount?: number }) {
  const lineSpacing = height / (lineCount + 1);
  const lines = Array.from({ length: lineCount }, (_, i) => {
    const y = lineSpacing * (i + 1);
    return (
      <Line
        key={i}
        x1={0}
        y1={y}
        x2={width}
        y2={y}
        stroke="rgba(160,132,92,0.4)"
        strokeWidth={0.5}
      />
    );
  });
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Rect x={0} y={0} width={width} height={height} fill={colors.newsprint} />
      {lines}
    </Svg>
  );
}
