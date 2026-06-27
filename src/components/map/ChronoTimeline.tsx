"use client";

import { Play, Pause } from "lucide-react";
import { cn } from "@/lib/utils";

// One node per historical era, in chronological order.
export type ChronoEra = {
  key: string;
  label: string;
  period: string;
  color: string;
};

type Props = {
  eras: ChronoEra[];
  activeEra: string | null;
  counts: Record<string, number>;
  playing: boolean;
  onSelectEra: (era: string | null) => void;
  onTogglePlay: () => void;
};

/**
 * Chronoscape — a timeline scrubber that turns the map into a 4D atlas.
 * Selecting an era filters the pins to that age; Play sweeps Ancient → Present,
 * lighting up each era's stories in turn (markers animate via `chrono-pop`).
 */
export default function ChronoTimeline({
  eras,
  activeEra,
  counts,
  playing,
  onSelectEra,
  onTogglePlay,
}: Props) {
  const active = eras.find((e) => e.key === activeEra) ?? null;
  const totalShown = active
    ? (counts[active.key] ?? 0)
    : Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-[1000] flex justify-center px-4">
      <div
        className="pointer-events-auto flex w-full max-w-3xl items-center gap-3 rounded-2xl border border-white/10 px-3 py-2.5 shadow-2xl backdrop-blur-md"
        style={{ backgroundColor: "rgba(13, 27, 42, 0.92)" }}
      >
        {/* Play / pause — sweep through the ages */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? "Pause the timeline" : "Play through the ages"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron-500 text-white shadow-md transition-colors hover:bg-saffron-600"
        >
          {playing ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 translate-x-px" />
          )}
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {/* Readout: what age are we standing in, and how much is here */}
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate font-serif text-sm text-white">
              {active ? active.label : "All ages"}
              <span className="ml-2 font-mono text-[11px] text-white/45">
                {active ? active.period : "the whole atlas"}
              </span>
            </span>
            <span className="shrink-0 font-mono text-[11px] text-gold-300">
              {totalShown.toLocaleString("en-IN")}{" "}
              {totalShown === 1 ? "story" : "stories"}
            </span>
          </div>

          {/* Era track */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectEra(null)}
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider transition-colors",
                activeEra === null
                  ? "bg-white/20 text-white"
                  : "text-white/40 hover:text-white/80"
              )}
            >
              All
            </button>
            <div className="scrollbar-hide flex flex-1 items-center gap-0.5 overflow-x-auto">
              {eras.map((e) => {
                const isActive = activeEra === e.key;
                const count = counts[e.key] ?? 0;
                return (
                  <button
                    key={e.key}
                    type="button"
                    onClick={() => onSelectEra(e.key)}
                    title={`${e.label} · ${e.period} · ${count} ${count === 1 ? "story" : "stories"}`}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 transition-all",
                      isActive ? "bg-white/15" : "hover:bg-white/[0.08]",
                      count === 0 && "opacity-40"
                    )}
                  >
                    <span
                      className={cn(
                        "h-2.5 w-2.5 rounded-full ring-2 ring-transparent transition-all",
                        isActive && "scale-110 ring-white/40"
                      )}
                      style={{ backgroundColor: e.color }}
                    />
                    <span
                      className={cn(
                        "hidden text-[11px] font-medium sm:block",
                        isActive ? "text-white" : "text-white/55"
                      )}
                    >
                      {e.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
