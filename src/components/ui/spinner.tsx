"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type SpinnerSize = "sm" | "md" | "lg";

interface RangoliSpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

const sizeMap: Record<SpinnerSize, number> = {
  sm: 24,
  md: 40,
  lg: 64,
};

function RangoliSpinner({ size = "md", className }: RangoliSpinnerProps) {
  const px = sizeMap[size];
  const r = px / 2;
  const cx = r;
  const cy = r;
  const petalR = r * 0.28;
  const petalOffset = r * 0.42;

  // 8 petals arranged in a circle (rangoli/diya motif)
  const petals = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI * 2) / 8;
    const x = cx + Math.cos(angle) * petalOffset;
    const y = cy + Math.sin(angle) * petalOffset;
    return { x, y, angle: (angle * 180) / Math.PI };
  });

  return (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      xmlns="http://www.w3.org/2000/svg"
      className={cn("animate-spin", className)}
      aria-label="Loading"
      role="status"
    >
      {/* Outer ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r - 2}
        fill="none"
        stroke="#F97316"
        strokeWidth="1.5"
        strokeDasharray="4 3"
        opacity="0.4"
      />
      {/* Petals */}
      {petals.map((p, i) => (
        <ellipse
          key={i}
          cx={p.x}
          cy={p.y}
          rx={petalR * 0.55}
          ry={petalR}
          fill={i % 2 === 0 ? "#F97316" : "#DAA520"}
          opacity={0.7 + (i % 2) * 0.2}
          transform={`rotate(${p.angle + 90}, ${p.x}, ${p.y})`}
        />
      ))}
      {/* Center diya flame */}
      <circle cx={cx} cy={cy} r={r * 0.22} fill="#880E4F" opacity="0.9" />
      <ellipse
        cx={cx}
        cy={cy - r * 0.18}
        rx={r * 0.1}
        ry={r * 0.16}
        fill="#DAA520"
        opacity="0.95"
      />
    </svg>
  );
}

export { RangoliSpinner };
export type { RangoliSpinnerProps, SpinnerSize };
