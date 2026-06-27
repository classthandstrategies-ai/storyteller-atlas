"use client";

import { eraMeta } from "@/lib/theme";

export default function MapLegend() {
  const eras = Object.entries(
    eraMeta as Record<string, { color: string; label: string }>
  );

  return (
    <div
      className="absolute bottom-8 left-4 z-[1000] rounded-xl border border-teal-100 bg-white/90 px-3 py-2.5 shadow-md backdrop-blur-sm"
      style={{ color: "#1A0F00" }}
    >
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-teal-600">
        Era
      </p>
      <ul className="flex flex-col gap-1">
        {eras.map(([key, meta]) => (
          <li key={key} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            <span className="text-[11px] font-medium text-teal-900">
              {meta.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
