import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

export type PieSlice = {
  value: number;
  color: string;
};

type Props = {
  size?: number;
  data: PieSlice[];
};

const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
  const a = ((angle - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(a),
    y: cy + r * Math.sin(a),
  };
};

const describeArc = (cx: number, cy: number, r: number, startAngle: number, endAngle: number) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    `L ${cx} ${cy}`,
    'Z',
  ].join(' ');
};

export default function PieChart({ size = 160, data }: Props) {
  const total = data.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    return <View style={{ width: size, height: size }} />;
  }

  let startAngle = 0;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2;

  return (
    <Svg width={size} height={size}>
      <G>
        {data.map((slice, idx) => {
          const angle = (slice.value / total) * 360;
          const endAngle = startAngle + angle;
          const path = describeArc(cx, cy, r, startAngle, endAngle);
          startAngle = endAngle;
          return <Path key={idx} d={path} fill={slice.color} />;
        })}
      </G>
    </Svg>
  );
}
