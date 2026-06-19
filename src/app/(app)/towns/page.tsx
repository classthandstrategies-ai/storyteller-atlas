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
    .select("id, name, historical_name, state, significance_tags, image_url, emoji")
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
      <div className="atlas-hero relative overflow-hidden py-16 px-4">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="eyebrow rule-gold text-gold-300">Heritage Map</div>
          <h1 className="mt-3 font-serif text-4xl lg:text-5xl text-white">
            Begin with a place.
          </h1>
          <p className="mt-3 text-lg text-white/65">
            Every town and the stories, elders, tours, and timelines tied to it.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="mb-8">
          <TownSearch initialQuery={searchParams.q ?? ""} />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-ink-900/60">
            <p className="text-xl">No towns found for &quot;{query}&quot;</p>
            <Link href="/towns" className="text-saffron-500 underline mt-2 inline-block">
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
    <details className="group rounded-xl overflow-hidden bg-card card-engraved" open>
      <summary className="flex items-center justify-between px-6 py-4 cursor-pointer bg-teal-50 hover:bg-teal-100 transition-colors list-none">
        <div className="flex items-center gap-3">
          <span className="text-xl font-serif font-semibold text-ink-900">{state}</span>
          <span className="text-xs font-medium text-teal-800 bg-teal-200 px-2 py-0.5 rounded-full">
            {towns.length} {towns.length === 1 ? "town" : "towns"}
          </span>
        </div>
        <ChevronDown className="h-5 w-5 text-saffron-500 transition-transform group-open:rotate-180" strokeWidth={2} />
      </summary>
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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
      className="block rounded-lg overflow-hidden card-engraved transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md bg-card group"
    >
      <div className="h-28 bg-teal-50 flex items-center justify-center overflow-hidden relative">
        {town.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={town.image_url}
            alt={town.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <Landmark className="h-10 w-10 text-teal-600/40" strokeWidth={1.25} />
        )}
      </div>
      <div className="p-3">
        <h3 className="font-serif font-semibold text-ink-900 group-hover:text-teal-700 transition-colors flex items-center gap-1">
          {town.name}
          <ArrowUpRight className="h-3.5 w-3.5 text-ink-300 transition-colors group-hover:text-teal-600" />
        </h3>
        {town.historical_name && (
          <p className="text-xs italic text-ink-900/60 mt-0.5">{town.historical_name}</p>
        )}
        <p className="text-xs text-ink-900/50 mt-1">{town.state}</p>
        {town.significance_tags && town.significance_tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {town.significance_tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] bg-teal-100 text-maroon-600 px-2 py-0.5 rounded-full border border-teal-200"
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
