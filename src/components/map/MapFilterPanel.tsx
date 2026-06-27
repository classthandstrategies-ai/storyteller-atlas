"use client";

import { eraMeta } from "@/lib/theme";
import { cn } from "@/lib/utils";
import {
  Landmark,
  Castle,
  Waves,
  Trees,
  Store,
  HandHeart,
  Swords,
  Sparkles,
  ScrollText,
  Feather,
  Map,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import type { StoryFilters } from "./MapClient";

const ERA_KEYS = Object.keys(
  eraMeta as Record<string, { color: string; label: string }>
);

const CATEGORIES: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "temple", label: "Temple", icon: Landmark },
  { key: "fort", label: "Fort", icon: Castle },
  { key: "river", label: "River", icon: Waves },
  { key: "forest", label: "Forest", icon: Trees },
  { key: "trade", label: "Trade", icon: Store },
  { key: "pilgrimage", label: "Pilgrimage", icon: HandHeart },
  { key: "battle", label: "Battle", icon: Swords },
  { key: "myth", label: "Myth", icon: Sparkles },
];

type Props = {
  filters: StoryFilters;
  setFilters: React.Dispatch<React.SetStateAction<StoryFilters>>;
  storyCount: number;
  radiusKm: number;
  setRadiusKm: (km: number) => void;
  isNearMeActive: boolean;
  isLoading: boolean;
};

const RADIUS_OPTIONS = [5, 10, 25, 50];

export default function MapFilterPanel({
  filters,
  setFilters,
  storyCount,
  radiusKm,
  setRadiusKm,
  isNearMeActive,
  isLoading,
}: Props) {
  const setFilter = <K extends keyof StoryFilters>(
    key: K,
    value: StoryFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () =>
    setFilters({
      era: null,
      category: null,
      story_type: "all",
      showTours: false,
    });

  const isDirty =
    filters.era !== null ||
    filters.category !== null ||
    filters.story_type !== "all" ||
    filters.showTours;

  return (
    <aside
      className="flex h-full w-[280px] shrink-0 flex-col overflow-y-auto border-r border-teal-100 bg-teal-50/80"
      style={{ color: "#1A0F00" }}
    >
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-teal-100 bg-teal-50/95 px-4 pb-3 pt-4 backdrop-blur">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-900">
            Filters
          </h2>
          {isDirty && (
            <button
              onClick={resetFilters}
              className="text-xs font-medium text-saffron-600 hover:underline"
            >
              Reset all
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-teal-700">
          {isLoading ? (
            <span className="animate-pulse">Loading stories…</span>
          ) : (
            <>
              Showing{" "}
              <span className="font-semibold text-saffron-600">
                {storyCount}
              </span>{" "}
              {storyCount === 1 ? "story" : "stories"}
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col gap-5 px-4 py-4">
        {/* Story type */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
            Story Type
          </h3>
          <div className="flex gap-2">
            {(
              [
                { value: "all", label: "All", icon: null },
                { value: "documented", label: "Documented", icon: ScrollText },
                { value: "legend", label: "Legend", icon: Feather },
              ] as {
                value: StoryFilters["story_type"];
                label: string;
                icon: LucideIcon | null;
              }[]
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setFilter("story_type", value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  filters.story_type === value
                    ? "border-saffron-600 bg-saffron-600 text-white"
                    : "border-teal-200 bg-white text-teal-800 hover:border-saffron-400"
                )}
              >
                {Icon && (
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                )}
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Era filter */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
            Era
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {ERA_KEYS.map((era) => {
              const meta = (
                eraMeta as Record<string, { color: string; label: string }>
              )[era];
              const active = filters.era === era;
              return (
                <button
                  key={era}
                  onClick={() => setFilter("era", active ? null : era)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
                    active
                      ? "border-transparent text-white shadow-sm"
                      : "border-teal-200 bg-white text-teal-800 hover:border-teal-400"
                  )}
                  style={
                    active
                      ? { backgroundColor: meta.color, borderColor: meta.color }
                      : {}
                  }
                >
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  {meta.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Category filter */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
            Category
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {CATEGORIES.map(({ key, label, icon: Icon }) => {
              const active = filters.category === key;
              return (
                <button
                  key={key}
                  onClick={() => setFilter("category", active ? null : key)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-saffron-600 bg-saffron-600 text-white"
                      : "border-teal-200 bg-white text-teal-800 hover:border-saffron-400"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Tour routes toggle */}
        <section>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-teal-200 bg-white px-3 py-2.5 transition-colors hover:border-saffron-400">
            <div className="flex items-center gap-2">
              <Map
                className="h-4 w-4 shrink-0 text-teal-700"
                strokeWidth={1.75}
              />
              <span className="text-xs font-medium text-teal-900">
                Show Tour Routes
              </span>
            </div>
            <div
              onClick={() => setFilter("showTours", !filters.showTours)}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors",
                filters.showTours ? "bg-saffron-600" : "bg-teal-200"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
                  filters.showTours ? "translate-x-4" : "translate-x-0"
                )}
              />
            </div>
          </label>
        </section>

        {/* Near Me radius — only when active */}
        {isNearMeActive && (
          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-blue-700">
              <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              Search Radius
            </h3>
            <div className="flex flex-wrap gap-2">
              {RADIUS_OPTIONS.map((km) => (
                <button
                  key={km}
                  onClick={() => setRadiusKm(km)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                    radiusKm === km
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-blue-200 bg-white text-blue-700 hover:border-blue-400"
                  )}
                >
                  {km} km
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
