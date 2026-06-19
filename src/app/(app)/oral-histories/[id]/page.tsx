// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("oral_histories").select("title").eq("id", params.id).single();
  return { title: data ? `${data.title} – Oral History – Storyteller Atlas` : "Oral History" };
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default async function OralHistoryPage({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();

  const { data: oh } = await supabase
    .from("oral_histories")
    .select(`
      id, title, transcript, audio_url, date_recorded, description,
      elders(id, name, photo_url, age, specialization_tags, towns(name)),
      profiles:interviewer_id(display_name),
      stories(id, title, slug)
    `)
    .eq("id", params.id)
    .single();

  if (!oh) notFound();

  const elder = oh.elders as any;
  const story = oh.stories as any;
  const interviewer = oh.profiles as any;
  const paragraphs: string[] = oh.transcript
    ? oh.transcript.split(/\n{2,}/).filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <Link
          href={elder ? `/elders/${elder.id}` : "/elders"}
          className="text-sm text-stone-500 hover:text-saffron-500 transition mb-6 inline-block"
        >
          &larr; Back to Elder Profile
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="space-y-4 sticky top-6">
              {elder && (
                <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5">
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Elder</p>
                  <div className="flex items-center gap-3">
                    {elder.photo_url ? (
                      <img src={elder.photo_url} alt={elder.name} className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-saffron-500 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                        {getInitials(elder.name)}
                      </div>
                    )}
                    <div>
                      <Link href={`/elders/${elder.id}`} className="font-bold text-ink-900 hover:text-saffron-500 transition">
                        {elder.name}
                      </Link>
                      {elder.age && <p className="text-xs text-stone-500">{elder.age} years old</p>}
                      {elder.towns?.name && <p className="text-xs text-stone-500">{elder.towns.name}</p>}
                    </div>
                  </div>
                  {(elder.specialization_tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(elder.specialization_tags as string[]).map((tag: string) => (
                        <span key={tag} className="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5 space-y-3 text-sm">
                {oh.date_recorded && (
                  <div>
                    <span className="text-stone-400 text-xs font-semibold uppercase tracking-wider">Recorded</span>
                    <p className="text-ink-900 mt-0.5">
                      {new Date(oh.date_recorded).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                  </div>
                )}
                {interviewer?.display_name && (
                  <div>
                    <span className="text-stone-400 text-xs font-semibold uppercase tracking-wider">Interviewer</span>
                    <p className="text-ink-900 mt-0.5">{interviewer.display_name}</p>
                  </div>
                )}
              </div>

              {story && (
                <div className="bg-teal-50 border border-teal-200 rounded-xl p-5">
                  <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider mb-2">Linked Story</p>
                  <Link href={`/stories/${story.slug}`} className="font-semibold text-ink-900 hover:text-saffron-500 transition">
                    {story.title}
                  </Link>
                  <Link href={`/stories/${story.slug}`} className="block mt-2 text-saffron-500 text-sm font-medium hover:underline">
                    Read the story &rarr;
                  </Link>
                </div>
              )}

              <ShareButton title={oh.title} />
            </div>
          </div>

          {/* Main */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-stone-100">
                <h1 className="text-2xl font-bold text-ink-900">{oh.title}</h1>
                {oh.description && (
                  <p className="text-stone-600 mt-2 leading-relaxed">{oh.description}</p>
                )}
              </div>

              {oh.audio_url && (
                <div className="px-6 py-5 bg-saffron-500/5 border-b border-stone-100">
                  <p className="text-xs font-semibold text-saffron-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    &#127897; Audio Recording
                  </p>
                  <audio controls className="w-full" style={{ accentColor: "#EA580C" }}>
                    <source src={oh.audio_url} type="audio/mpeg" />
                    <source src={oh.audio_url} type="audio/wav" />
                    Your browser does not support audio playback.
                  </audio>
                </div>
              )}

              <div className="p-6">
                <h2 className="text-lg font-bold text-ink-900 mb-4">Transcript</h2>
                {paragraphs.length > 0 ? (
                  <div className="space-y-4">
                    {paragraphs.map((para, i) => (
                      <p key={i} className="text-stone-700 leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-stone-400 italic">No transcript available for this oral history.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShareButton({ title }: { title: string }) {
  // Server component — uses inline onclick script
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof navigator !== "undefined") {
          if (navigator.share) {
            navigator.share({ title, url: window.location.href });
          } else {
            navigator.clipboard.writeText(window.location.href);
          }
        }
      }}
      className="w-full flex items-center justify-center gap-2 border border-stone-200 bg-white text-ink-900 font-medium px-4 py-2.5 rounded-xl hover:bg-stone-50 transition text-sm"
    >
      Share This Story
    </button>
  );
}
