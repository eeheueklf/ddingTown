"use client"

import { useId } from "react"

const TREND_COLOR = { up: "#ef4444", down: "#3b82f6", flat: "#9ca3af" } as const

type Props = {
  values: number[]
  className?: string
}

export function Sparkline({ values, className }: Props) {
  const gradientId = useId();

  if (values.length < 2) {
    return (
      <div className={`flex items-center ${className ?? ""}`}>
        <div className="w-full border-t border-dashed border-border" />
      </div>
    );
  }

  const first = values[0];
  const last = values[values.length - 1];
  const color = last > first ? TREND_COLOR.up : last < first ? TREND_COLOR.down : TREND_COLOR.flat;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 100;
    const y = max === min ? 16 : 30 - ((v - min) / range) * 28;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const line = `M${points.join(" L")}`;
  const area = `${line} L100,32 L0,32 Z`;

  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.2} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
