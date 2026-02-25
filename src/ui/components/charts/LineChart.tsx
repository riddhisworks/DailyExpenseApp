import React from 'react';
import Svg, { Polyline, Line, G, Circle } from 'react-native-svg';

export type LinePoint = {
  label: string;
  income: number;
  expense: number;
};

type Props = {
  width?: number;
  height?: number;
  data: LinePoint[];
  incomeColor?: string;
  expenseColor?: string;
  axisColor?: string;
};

export default function LineChart({
  width = 300,
  height = 160,
  data,
  incomeColor = '#34C759',
  expenseColor = '#FF3B30',
  axisColor = '#E0E0E0',
}: Props) {
  if (data.length === 0) return null;

  const padding = 16;
  const maxValue = Math.max(
    1,
    ...data.map((d) => Math.max(d.income, d.expense))
  );
  const stepX = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;

  const point = (value: number, index: number) => {
    const x = padding + index * stepX;
    const y = height - padding - (value / maxValue) * (height - padding * 2);
    return { x, y };
  };

  const incomePoints = data.map((d, i) => point(d.income, i));
  const expensePoints = data.map((d, i) => point(d.expense, i));

  const toPolyline = (pts: { x: number; y: number }[]) =>
    pts.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <Svg width={width} height={height}>
      <G>
        <Line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke={axisColor}
          strokeWidth={1}
        />
        <Polyline
          points={toPolyline(incomePoints)}
          fill="none"
          stroke={incomeColor}
          strokeWidth={2}
        />
        <Polyline
          points={toPolyline(expensePoints)}
          fill="none"
          stroke={expenseColor}
          strokeWidth={2}
        />
        {incomePoints.map((p, i) => (
          <Circle key={`i-${i}`} cx={p.x} cy={p.y} r={2} fill={incomeColor} />
        ))}
        {expensePoints.map((p, i) => (
          <Circle key={`e-${i}`} cx={p.x} cy={p.y} r={2} fill={expenseColor} />
        ))}
      </G>
    </Svg>
  );
}
