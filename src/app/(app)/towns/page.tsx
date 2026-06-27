import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import TownSearch from "./TownSearch";
import { Landmark, ChevronDown, ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Towns & Villages | Storyteller Atlas",
};

interface Town {
  id: string;
  name: string;
  historical_name?: string;
  state: string;
  significance_tags?: string[];
  image_url?: string;
  emoji?: string;
}

interface StateGroup {
  state: string;
  towns: Town[];
}

export default async function TownsPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const supabase = await createServerSupabase();
  const query = searchParams.q?.toLowerCase() ?? "";

  const { data: towns } = await supabase
    .from("towns")
    .select(
      "id, name, historical_name, state, significance_tags, image_url, emoji"
    )
    .order("state")
    .order("name");

  const allTowns: Town[] = towns ?? [];

  const filtered = query
    ? allTowns.filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          t.historical_name?.toLowerCase().includes(query) ||
          t.state.toLowerCase().includes(query)
      )
    : allTowns;

  const grouped: StateGroup[] = Object.entries(
    filtered.reduce<Record<string, Town[]>>((acc, town) => {
      if (!acc[town.state]) acc[town.state] = [];
      acc[town.state].push(town);
      return acc;
    }, {})
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([state, towns]) => ({ state, towns }));

  return (
    <div className="min-h-screen bg-ink-100">
      {/* Header */}
      <div className="atlas-hero relative overflow-hidden px-4 py-16">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="eyebrow rule-gold text-gold-300">Heritage Map</div>
          <h1 className="mt-3 font-serif text-4xl text-white lg:text-5xl">
            Begin with a place.
          </h1>
          <p className="mt-3 text-lg text-white/65">
            Every town and the stories, elders, tours, and timelines tied to it.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Search */}
        <div className="mb-8">
          <TownSearch initialQuery={searchParams.q ?? ""} />
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center text-ink-900/60">
            <p className="text-xl">No towns found for &quot;{query}&quot;</p>
            <Link
              href="/towns"
              className="mt-2 inline-block text-saffron-500 underline"
            >
              Clear search
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map(({ state, towns }) => (
              <StateAccordion key={state} state={state} towns={towns} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StateAccordion({ state, towns }: StateGroup) {
  return (
    <details
      className="card-engraved group overflow-hidden rounded-xl bg-card"
      open
    >
      <summary className="flex cursor-pointer list-none items-center justify-between bg-teal-50 px-6 py-4 transition-colors hover:bg-teal-100">
        <div className="flex items-center gap-3">
          <span className="font-serif text-xl font-semibold text-ink-900">
            {state}
          </span>
          <span className="rounded-full bg-teal-200 px-2 py-0.5 text-xs font-medium text-teal-800">
            {towns.length} {towns.length === 1 ? "town" : "towns"}
          </span>
        </div>
        <ChevronDown
          className="h-5 w-5 text-saffron-500 transition-transform group-open:rotate-180"
          strokeWidth={2}
        />
      </summary>
      <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 md:grid-cols-3">
        {towns.map((town) => (
          <TownCard key={town.id} town={town} />
        ))}
      </div>
    </details>
  );
}

function TownCard({ town }: { town: Town }) {
  return (
    <Link
      href={`/towns/${town.id}`}
      className="card-engraved group block overflow-hidden rounded-lg bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative flex h-28 items-center justify-center overflow-hidden bg-teal-50">
        {town.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={town.image_url}
            alt={town.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <Landmark className="h-10 w-10 text-teal-600/40" strokeWidth={1.25} />
        )}
      </div>
      <div className="p-3">
        <h3 className="flex items-center gap-1 font-serif font-semibold text-ink-900 transition-colors group-hover:text-teal-700">
          {town.name}
          <ArrowUpRight className="h-3.5 w-3.5 text-ink-300 transition-colors group-hover:text-teal-600" />
        </h3>
        {town.historical_name && (
          <p className="mt-0.5 text-xs italic text-ink-900/60">
            {town.historical_name}
          </p>
        )}
        <p className="mt-1 text-xs text-ink-900/50">{town.state}</p>
        {town.significance_tags && town.significance_tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {town.significance_tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-teal-200 bg-teal-100 px-2 py-0.5 text-[10px] text-maroon-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
