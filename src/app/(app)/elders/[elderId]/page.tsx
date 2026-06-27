// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: { elderId: string };
}) {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("elders")
    .select("name")
    .eq("id", params.elderId)
    .single();
  return { title: data ? `${data.name} – Storyteller Atlas` : "Elder Profile" };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function ElderProfilePage({
  params,
}: {
  params: { elderId: string };
}) {
  const supabase = await createServerSupabase();

  const { data: elder } = await supabase
    .from("elders")
    .select(
      `
      id, name, age, bio, photo_url, is_last_witness, specialization_tags,
      towns(id, name),
      oral_histories(id, title, date_recorded, audio_url, profiles:interviewer_id(display_name)),
      story_elders(story_id, stories(id, title, slug))
    `
    )
    .eq("id", params.elderId)
    .single();

  if (!elder) notFound();

  const tags: string[] = elder.specialization_tags ?? [];
  const oralHistories = (elder.oral_histories as any[]) ?? [];
  const linkedStories = (elder.story_elders as any[]) ?? [];

  return (
    <div className="min-h-screen bg-stone-50">
      {elder.is_last_witness && (
        <div className="bg-red-600 px-4 py-4 text-white">
          <div className="mx-auto flex max-w-5xl items-start gap-3">
            <span className="mt-0.5 animate-pulse text-2xl">&#128680;</span>
            <div>
              <p className="text-lg font-bold">Last Witness Alert</p>
              <p className="mt-0.5 text-sm text-red-100">
                {elder.name} may be one of the last living witnesses to certain
                historical events. Their stories are irreplaceable &mdash;
                please help document them before it&apos;s too late.
              </p>
              <Link
                href={`/contribute/oral-history?elderId=${elder.id}`}
                className="mt-2 inline-block rounded-lg bg-white px-4 py-1.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                Record an Interview Now
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link
          href="/elders"
          className="mb-6 inline-block text-sm text-stone-500 transition hover:text-saffron-500"
        >
          &larr; Back to Elders Directory
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="sticky top-6 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
              <div className="relative flex h-56 items-center justify-center bg-stone-100">
                {elder.photo_url ? (
                  <img
                    src={elder.photo_url}
                    alt={elder.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-saffron-500 text-3xl font-bold text-white">
                    {getInitials(elder.name)}
                  </div>
                )}
                {elder.is_last_witness && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-red-600 px-2 py-1 text-xs font-bold uppercase tracking-wide text-white">
                    Last Witness
                  </span>
                )}
              </div>
              <div className="p-5">
                <h1 className="text-2xl font-bold text-ink-900">
                  {elder.name}
                </h1>
                <div className="mt-2 space-y-1 text-sm text-stone-600">
                  {elder.age && (
                    <p>
                      <span className="font-medium">Age:</span> {elder.age}
                    </p>
                  )}
                  {(elder.towns as { name: string } | null)?.name && (
                    <p>
                      <span className="font-medium">Town:</span>{" "}
                      {(elder.towns as { name: string }).name}
                    </p>
                  )}
                </div>
                {tags.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Specializations
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs text-teal-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <Link
                  href={`/contribute/oral-history?elderId=${elder.id}`}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-saffron-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-saffron-700"
                >
                  Record Interview
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-2">
            {elder.bio && (
              <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
                <h2 className="mb-3 text-lg font-bold text-ink-900">
                  Biography
                </h2>
                <p className="whitespace-pre-wrap leading-relaxed text-stone-700">
                  {elder.bio}
                </p>
              </div>
            )}

            <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-ink-900">
                Oral Histories ({oralHistories.length})
              </h2>
              {oralHistories.length > 0 ? (
                <div className="space-y-4">
                  {oralHistories.map((oh: any) => (
                    <div
                      key={oh.id}
                      className="rounded-lg border border-stone-100 p-4 transition hover:border-saffron-500/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/oral-histories/${oh.id}`}
                          className="font-semibold text-ink-900 transition hover:text-saffron-500"
                        >
                          {oh.title}
                        </Link>
                        {oh.date_recorded && (
                          <span className="whitespace-nowrap text-xs text-stone-400">
                            {new Date(oh.date_recorded).toLocaleDateString(
                              "en-IN",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </span>
                        )}
                      </div>
                      {oh.profiles?.display_name && (
                        <p className="mt-1 text-xs text-stone-500">
                          Interviewed by{" "}
                          <span className="font-medium">
                            {oh.profiles.display_name}
                          </span>
                        </p>
                      )}
                      {oh.audio_url && (
                        <div className="mt-3">
                          <audio
                            controls
                            className="h-10 w-full"
                            style={{ accentColor: "#EA580C" }}
                          >
                            <source src={oh.audio_url} />
                          </audio>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-stone-400">
                  No oral histories yet.{" "}
                  <Link
                    href={`/contribute/oral-history?elderId=${elder.id}`}
                    className="text-saffron-500 underline"
                  >
                    Be the first to record one.
                  </Link>
                </p>
              )}
            </div>

            {linkedStories.length > 0 && (
              <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-bold text-ink-900">
                  Stories Featuring {elder.name}
                </h2>
                <div className="space-y-2">
                  {linkedStories.map((se: any) => (
                    <Link
                      key={se.story_id}
                      href={`/stories/${se.stories?.slug}`}
                      className="flex items-center justify-between rounded-lg border border-stone-100 p-3 transition hover:border-saffron-500/40 hover:bg-teal-50/30"
                    >
                      <span className="font-medium text-ink-900">
                        {se.stories?.title}
                      </span>
                      <span className="text-sm text-saffron-500">
                        Read &rarr;
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
