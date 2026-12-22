"use client";

import { useId } from "react";

export const priceSeries = (base: number, trend: number) =>
  Array.from({ length: 30 }, (_, i) => base * (1 - trend / 100 + (trend / 100) * (i / 29) + Math.sin(i * 0.9) * 0.015));

export function PriceChart({ points }: { points: number[] }) {
  const id = useId();
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const span = hi - lo || 1;
  const path = points.map((p, i) => `${i ? "L" : "M"}${(i / (points.length - 1)) * 100},${40 - ((p - lo) / span) * 36}`).join(" ");
  return (
    <svg viewBox="0 0 100 44" className="h-32 w-full" preserveAspectRatio="none" role="img" aria-label="Preço em 30 dias">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0E9384" stopOpacity=".35" />
          <stop offset="1" stopColor="#0E9384" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L100,44 L0,44 Z`} fill={`url(#${id})`} />
      <path d={path} fill="none" stroke="#0E9384" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
