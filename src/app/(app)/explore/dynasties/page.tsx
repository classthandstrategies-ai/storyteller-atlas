import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Crown, Search, Landmark } from "lucide-react";

export const metadata = { title: "Dynasties – Storyteller Atlas" };

interface Dynasty {
  id: string;
  name: string;
  start_year: number | null;
  end_year: number | null;
  region: string | null;
  color_hex: string | null;
  description: string | null;
}

interface PageProps {
  searchParams: { region?: string; era?: string; q?: string };
}

export default async function DynastiesPage({ searchParams }: PageProps) {
  const supabase = await createServerSupabase();
  const query = supabase
    .from("dynasties")
    .select("*")
    .order("start_year", { ascending: true });

  const dynasties: Dynasty[] = (await query).data ?? [];

  // Client-side filtering will handle search; derive unique regions for filter pills
  const regions = Array.from(
    new Set(dynasties.map((d) => d.region).filter(Boolean))
  ) as string[];

  const activeRegion = searchParams.region ?? "";
  const activeEra = searchParams.era ?? "";
  const searchQ = searchParams.q ?? "";

  const filtered = dynasties.filter((d) => {
    if (activeRegion && d.region !== activeRegion) return false;
    if (searchQ && !d.name.toLowerCase().includes(searchQ.toLowerCase()))
      return false;
    if (activeEra) {
      const era = parseInt(activeEra);
      const start = d.start_year ?? -Infinity;
      const end = d.end_year ?? Infinity;
      if (era < start || era > end) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Header */}
      <div className="atlas-hero relative overflow-hidden px-6 py-14">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="eyebrow rule-gold text-gold-300">
            Rulers across the ages
          </div>
          <h1 className="mt-3 flex items-center gap-3 font-serif text-4xl text-white lg:text-5xl">
            <Crown className="h-9 w-9 text-gold-400" strokeWidth={1.5} />{" "}
            Dynasties of India
          </h1>
          <p className="mt-3 max-w-xl text-lg font-light text-white/65">
            Explore the ruling dynasties that shaped Indian history
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          {/* Search */}
          <form className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
              strokeWidth={1.75}
            />
            <input
              type="search"
              name="q"
              defaultValue={searchQ}
              placeholder="Search dynasties…"
              className="w-full rounded-lg border border-ink-200 bg-card py-2 pl-10 pr-4 text-ink-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
            />
          </form>

          {/* Region filter */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/explore/dynasties"
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                !activeRegion
                  ? "border-maroon-600 bg-maroon-600 text-white"
                  : "border-ink-200 bg-ink-50 text-ink-600 hover:border-maroon-300 hover:text-maroon-600"
              )}
            >
              All Regions
            </Link>
            {regions.map((r) => (
              <Link
                key={r}
                href={`/explore/dynasties?region=${encodeURIComponent(r)}`}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  activeRegion === r
                    ? "border-maroon-600 bg-maroon-600 text-white"
                    : "border-ink-200 bg-ink-50 text-ink-600 hover:border-maroon-300 hover:text-maroon-600"
                )}
              >
                {r}
              </Link>
            ))}
          </div>
        </div>

        {/* Count */}
        <p className="mb-6 text-sm text-ink-500">
          Showing {filtered.length} of {dynasties.length} dynasties
        </p>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Landmark
              className="mx-auto mb-4 h-10 w-10 text-ink-300"
              strokeWidth={1.25}
            />
            <p className="text-xl text-ink-600">No dynasties found</p>
            <Link
              href="/explore/dynasties"
              className="mt-2 inline-block text-sm font-medium text-teal-700 hover:text-teal-800"
            >
              Clear filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((dynasty) => (
              <Link
                key={dynasty.id}
                href={`/explore/dynasties/${dynasty.id}`}
                className="card-engraved group block overflow-hidden rounded-xl bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                {/* Color band */}
                <div
                  className="h-2"
                  style={{ backgroundColor: dynasty.color_hex ?? "#DAA520" }}
                />
                <div className="p-4">
                  <h2 className="font-serif text-lg text-ink-900 transition-colors group-hover:text-teal-700">
                    {dynasty.name}
                  </h2>
                  {(dynasty.start_year || dynasty.end_year) && (
                    <p className="mt-1 font-mono text-xs tracking-wide text-ink-400">
                      {dynasty.start_year ?? "?"} –{" "}
                      {dynasty.end_year ?? "present"}
                    </p>
                  )}
                  {dynasty.region && (
                    <span className="mt-2 inline-block rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs text-teal-700">
                      {dynasty.region}
                    </span>
                  )}
                  {dynasty.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-500">
                      {dynasty.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
