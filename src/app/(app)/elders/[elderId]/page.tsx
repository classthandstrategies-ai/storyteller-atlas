// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: { elderId: string } }) {
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("elders").select("name").eq("id", params.elderId).single();
  return { title: data ? `${data.name} – Storyteller Atlas` : "Elder Profile" };
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default async function ElderProfilePage({ params }: { params: { elderId: string } }) {
  const supabase = await createServerSupabase();

  const { data: elder } = await supabase
    .from("elders")
    .select(`
      id, name, age, bio, photo_url, is_last_witness, specialization_tags,
      towns(id, name),
      oral_histories(id, title, date_recorded, audio_url, profiles:interviewer_id(display_name)),
      story_elders(story_id, stories(id, title, slug))
    `)
    .eq("id", params.elderId)
    .single();

  if (!elder) notFound();

  const tags: string[] = elder.specialization_tags ?? [];
  const oralHistories = (elder.oral_histories as any[]) ?? [];
  const linkedStories = (elder.story_elders as any[]) ?? [];

  return (
    <div className="min-h-screen bg-stone-50">
      {elder.is_last_witness && (
        <div className="bg-red-600 text-white px-4 py-4">
          <div className="max-w-5xl mx-auto flex items-start gap-3">
            <span className="text-2xl animate-pulse mt-0.5">&#128680;</span>
            <div>
              <p className="font-bold text-lg">Last Witness Alert</p>
              <p className="text-red-100 text-sm mt-0.5">
                {elder.name} may be one of the last living witnesses to certain historical events.
                Their stories are irreplaceable &mdash; please help document them before it&apos;s too late.
              </p>
              <Link
                href={`/contribute/oral-history?elderId=${elder.id}`}
                className="inline-block mt-2 bg-white text-red-600 font-semibold px-4 py-1.5 rounded-lg text-sm hover:bg-red-50 transition"
              >
                Record an Interview Now
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 py-10">
        <Link href="/elders" className="text-sm text-stone-500 hover:text-saffron-500 transition mb-6 inline-block">
          &larr; Back to Elders Directory
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden sticky top-6">
              <div className="h-56 bg-stone-100 flex items-center justify-center relative">
                {elder.photo_url ? (
                  <img src={elder.photo_url} alt={elder.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-saffron-500 flex items-center justify-center text-white text-3xl font-bold">
                    {getInitials(elder.name)}
                  </div>
                )}
                {elder.is_last_witness && (
                  <span className="absolute bottom-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide">
                    Last Witness
                  </span>
                )}
              </div>
              <div className="p-5">
                <h1 className="text-2xl font-bold text-ink-900">{elder.name}</h1>
                <div className="mt-2 space-y-1 text-sm text-stone-600">
                  {elder.age && <p><span className="font-medium">Age:</span> {elder.age}</p>}
                  {(elder.towns as { name: string } | null)?.name && (
                    <p><span className="font-medium">Town:</span> {(elder.towns as { name: string }).name}</p>
                  )}
                </div>
                {tags.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">Specializations</p>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span key={tag} className="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <Link
                  href={`/contribute/oral-history?elderId=${elder.id}`}
                  className="mt-5 w-full flex items-center justify-center gap-2 bg-saffron-500 text-white font-semibold px-4 py-2.5 rounded-lg hover:bg-saffron-700 transition text-sm"
                >
                  Record Interview
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            {elder.bio && (
              <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-6">
                <h2 className="text-lg font-bold text-ink-900 mb-3">Biography</h2>
                <p className="text-stone-700 leading-relaxed whitespace-pre-wrap">{elder.bio}</p>
              </div>
            )}

            <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-6">
              <h2 className="text-lg font-bold text-ink-900 mb-4">
                Oral Histories ({oralHistories.length})
              </h2>
              {oralHistories.length > 0 ? (
                <div className="space-y-4">
                  {oralHistories.map((oh: any) => (
                    <div key={oh.id} className="border border-stone-100 rounded-lg p-4 hover:border-saffron-500/30 transition">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/oral-histories/${oh.id}`} className="font-semibold text-ink-900 hover:text-saffron-500 transition">
                          {oh.title}
                        </Link>
                        {oh.date_recorded && (
                          <span className="text-xs text-stone-400 whitespace-nowrap">
                            {new Date(oh.date_recorded).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                          </span>
                        )}
                      </div>
                      {oh.profiles?.display_name && (
                        <p className="text-xs text-stone-500 mt-1">
                          Interviewed by <span className="font-medium">{oh.profiles.display_name}</span>
                        </p>
                      )}
                      {oh.audio_url && (
                        <div className="mt-3">
                          <audio controls className="w-full h-10" style={{ accentColor: "#EA580C" }}>
                            <source src={oh.audio_url} />
                          </audio>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-stone-400 text-sm">
                  No oral histories yet.{" "}
                  <Link href={`/contribute/oral-history?elderId=${elder.id}`} className="text-saffron-500 underline">
                    Be the first to record one.
                  </Link>
                </p>
              )}
            </div>

            {linkedStories.length > 0 && (
              <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-6">
                <h2 className="text-lg font-bold text-ink-900 mb-4">Stories Featuring {elder.name}</h2>
                <div className="space-y-2">
                  {linkedStories.map((se: any) => (
                    <Link
                      key={se.story_id}
                      href={`/stories/${se.stories?.slug}`}
                      className="flex items-center justify-between p-3 rounded-lg border border-stone-100 hover:border-saffron-500/40 hover:bg-teal-50/30 transition"
                    >
                      <span className="text-ink-900 font-medium">{se.stories?.title}</span>
                      <span className="text-saffron-500 text-sm">Read &rarr;</span>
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
