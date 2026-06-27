// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { AlertTriangle, Plus, Mic, ArrowRight, Users } from "lucide-react";

export const metadata = { title: "Elders | Storyteller Atlas" };

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function EldersPage({
  searchParams,
}: {
  searchParams: { q?: string; town?: string };
}) {
  const supabase = await createServerSupabase();

  let query = supabase
    .from("elders")
    .select(
      `id, name, age, bio, photo_url, is_last_witness, specialization_tags,
      towns(id, name),
      oral_histories(count)`
    )
    .order("name");

  if (searchParams.q) query = query.ilike("name", `%${searchParams.q}%`);
  if (searchParams.town) query = query.eq("town_id", searchParams.town);

  const { data: elders } = await query;
  const { data: towns } = await supabase
    .from("towns")
    .select("id, name")
    .order("name");

  const lastWitnessCount = elders?.filter((e) => e.is_last_witness).length ?? 0;

  return (
    <div className="min-h-screen bg-stone-50">
      {lastWitnessCount > 0 && (
        <div className="bg-maroon-600 px-4 py-3 text-white">
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <AlertTriangle
              className="h-5 w-5 shrink-0 animate-pulse"
              strokeWidth={2}
            />
            <div>
              <span className="font-bold">Urgent: </span>
              <span>
                {lastWitnessCount} Last Witness elder
                {lastWitnessCount > 1 ? "s" : ""} in our directory — their
                stories may be lost forever without documentation.
              </span>
            </div>
            <Link
              href="/contribute/oral-history"
              className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-1 text-sm font-semibold text-maroon-600 transition hover:bg-maroon-50"
            >
              <Mic className="h-3.5 w-3.5" strokeWidth={2} /> Record Now
            </Link>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-ink-900">
              The people who remember.
            </h1>
            <p className="mt-1 text-stone-500">
              The keepers of living memory, and the histories they carry.
            </p>
          </div>
          <Link
            href="/contribute/elder"
            className="inline-flex items-center gap-2 rounded-lg bg-saffron-500 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-saffron-600"
          >
            <Plus className="h-4 w-4" strokeWidth={2} /> Document an Elder
          </Link>
        </div>

        <form method="GET" className="mb-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            name="q"
            defaultValue={searchParams.q}
            placeholder="Search elders by name…"
            className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-ink-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-saffron-500"
          />
          <select
            name="town"
            defaultValue={searchParams.town ?? ""}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-ink-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
          >
            <option value="">All Towns</option>
            {towns?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-ink-900 px-6 py-2.5 font-semibold text-white transition hover:bg-stone-800"
          >
            Search
          </button>
        </form>

        {elders && elders.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {elders.map((elder) => {
              const oralCount =
                (elder.oral_histories as { count: number }[])?.[0]?.count ?? 0;
              const tags: string[] = elder.specialization_tags ?? [];
              return (
                <Link
                  key={elder.id}
                  href={`/elders/${elder.id}`}
                  className="group overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="relative flex h-40 items-center justify-center bg-stone-100">
                    {elder.photo_url ? (
                      <img
                        src={elder.photo_url}
                        alt={elder.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-saffron-500 text-2xl font-bold text-white">
                        {getInitials(elder.name)}
                      </div>
                    )}
                    {elder.is_last_witness && (
                      <span className="absolute right-2 top-2 rounded-full bg-maroon-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                        Last Witness
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h2 className="text-lg font-bold text-ink-900 transition group-hover:text-saffron-500">
                      {elder.name}
                    </h2>
                    <div className="mt-0.5 flex items-center gap-2 text-sm text-stone-500">
                      {elder.age && <span>{elder.age} years old</span>}
                      {elder.age &&
                        (elder.towns as { name: string } | null) && (
                          <span>·</span>
                        )}
                      {(elder.towns as { name: string } | null)?.name && (
                        <span>{(elder.towns as { name: string }).name}</span>
                      )}
                    </div>
                    {tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs text-teal-800"
                          >
                            {tag}
                          </span>
                        ))}
                        {tags.length > 3 && (
                          <span className="text-xs text-stone-400">
                            +{tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-stone-500">
                        {oralCount} oral{" "}
                        {oralCount === 1 ? "history" : "histories"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-saffron-600 group-hover:underline">
                        View profile <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center text-stone-400">
            <Users
              className="mx-auto mb-4 h-10 w-10 text-stone-300"
              strokeWidth={1.25}
            />
            <p className="text-lg font-medium">
              No elders recorded for this place.
            </p>
            <p className="mt-1 text-sm">
              Know someone who remembers?{" "}
              <Link
                href="/contribute/elder"
                className="text-saffron-500 underline"
              >
                Document them →
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
