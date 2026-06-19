// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { AlertTriangle, Plus, Mic, ArrowRight, Users } from "lucide-react";

export const metadata = { title: "Elders | Storyteller Atlas" };

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default async function EldersPage({
  searchParams,
}: {
  searchParams: { q?: string; town?: string };
}) {
  const supabase = await createServerSupabase();

  let query = supabase
    .from("elders")
    .select(`id, name, age, bio, photo_url, is_last_witness, specialization_tags,
      towns(id, name),
      oral_histories(count)`)
    .order("name");

  if (searchParams.q) query = query.ilike("name", `%${searchParams.q}%`);
  if (searchParams.town) query = query.eq("town_id", searchParams.town);

  const { data: elders } = await query;
  const { data: towns } = await supabase.from("towns").select("id, name").order("name");

  const lastWitnessCount = elders?.filter((e) => e.is_last_witness).length ?? 0;

  return (
    <div className="min-h-screen bg-stone-50">
      {lastWitnessCount > 0 && (
        <div className="bg-maroon-600 text-white px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 animate-pulse" strokeWidth={2} />
            <div>
              <span className="font-bold">Urgent: </span>
              <span>
                {lastWitnessCount} Last Witness elder{lastWitnessCount > 1 ? "s" : ""} in our
                directory — their stories may be lost forever without documentation.
              </span>
            </div>
            <Link
              href="/contribute/oral-history"
              className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap bg-white text-maroon-600 font-semibold px-4 py-1 rounded-full text-sm hover:bg-maroon-50 transition"
            >
              <Mic className="h-3.5 w-3.5" strokeWidth={2} /> Record Now
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-ink-900">The people who remember.</h1>
            <p className="text-stone-500 mt-1">The keepers of living memory, and the histories they carry.</p>
          </div>
          <Link
            href="/contribute/elder"
            className="inline-flex items-center gap-2 bg-saffron-500 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-saffron-600 transition shadow-sm"
          >
            <Plus className="h-4 w-4" strokeWidth={2} /> Document an Elder
          </Link>
        </div>

        <form method="GET" className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            type="text"
            name="q"
            defaultValue={searchParams.q}
            placeholder="Search elders by name…"
            className="flex-1 border border-stone-300 rounded-lg px-4 py-2.5 text-ink-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-saffron-500 bg-white"
          />
          <select
            name="town"
            defaultValue={searchParams.town ?? ""}
            className="border border-stone-300 rounded-lg px-4 py-2.5 text-ink-900 bg-white focus:outline-none focus:ring-2 focus:ring-saffron-500"
          >
            <option value="">All Towns</option>
            {towns?.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-ink-900 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-stone-800 transition"
          >
            Search
          </button>
        </form>

        {elders && elders.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {elders.map((elder) => {
              const oralCount = (elder.oral_histories as { count: number }[])?.[0]?.count ?? 0;
              const tags: string[] = elder.specialization_tags ?? [];
              return (
                <Link
                  key={elder.id}
                  href={`/elders/${elder.id}`}
                  className="group bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition overflow-hidden"
                >
                  <div className="relative h-40 bg-stone-100 flex items-center justify-center">
                    {elder.photo_url ? (
                      <img src={elder.photo_url} alt={elder.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-saffron-500 flex items-center justify-center text-white text-2xl font-bold">
                        {getInitials(elder.name)}
                      </div>
                    )}
                    {elder.is_last_witness && (
                      <span className="absolute top-2 right-2 bg-maroon-600 text-white text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                        Last Witness
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h2 className="text-lg font-bold text-ink-900 group-hover:text-saffron-500 transition">
                      {elder.name}
                    </h2>
                    <div className="flex items-center gap-2 text-sm text-stone-500 mt-0.5">
                      {elder.age && <span>{elder.age} years old</span>}
                      {elder.age && (elder.towns as { name: string } | null) && <span>·</span>}
                      {(elder.towns as { name: string } | null)?.name && (
                        <span>{(elder.towns as { name: string }).name}</span>
                      )}
                    </div>
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                            {tag}
                          </span>
                        ))}
                        {tags.length > 3 && (
                          <span className="text-xs text-stone-400">+{tags.length - 3} more</span>
                        )}
                      </div>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-stone-500">
                        {oralCount} oral {oralCount === 1 ? "history" : "histories"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-saffron-600 text-sm font-medium group-hover:underline">
                        View profile <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 text-stone-400">
            <Users className="mx-auto h-10 w-10 mb-4 text-stone-300" strokeWidth={1.25} />
            <p className="text-lg font-medium">No elders recorded for this place.</p>
            <p className="text-sm mt-1">
              Know someone who remembers?{" "}
              <Link href="/contribute/elder" className="text-saffron-500 underline">
                Document them →
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
