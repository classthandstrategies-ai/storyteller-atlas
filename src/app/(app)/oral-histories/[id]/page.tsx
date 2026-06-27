// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("oral_histories")
    .select("title")
    .eq("id", params.id)
    .single();
  return {
    title: data
      ? `${data.title} – Oral History – Storyteller Atlas`
      : "Oral History",
  };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function OralHistoryPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createServerSupabase();

  const { data: oh } = await supabase
    .from("oral_histories")
    .select(
      `
      id, title, transcript, audio_url, date_recorded, description,
      elders(id, name, photo_url, age, specialization_tags, towns(name)),
      profiles:interviewer_id(display_name),
      stories(id, title, slug)
    `
    )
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
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href={elder ? `/elders/${elder.id}` : "/elders"}
          className="mb-6 inline-block text-sm text-stone-500 transition hover:text-saffron-500"
        >
          &larr; Back to Elder Profile
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Sidebar */}
          <div className="order-2 lg:order-1 lg:col-span-1">
            <div className="sticky top-6 space-y-4">
              {elder && (
                <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Elder
                  </p>
                  <div className="flex items-center gap-3">
                    {elder.photo_url ? (
                      <img
                        src={elder.photo_url}
                        alt={elder.name}
                        className="h-14 w-14 flex-shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-saffron-500 text-lg font-bold text-white">
                        {getInitials(elder.name)}
                      </div>
                    )}
                    <div>
                      <Link
                        href={`/elders/${elder.id}`}
                        className="font-bold text-ink-900 transition hover:text-saffron-500"
                      >
                        {elder.name}
                      </Link>
                      {elder.age && (
                        <p className="text-xs text-stone-500">
                          {elder.age} years old
                        </p>
                      )}
                      {elder.towns?.name && (
                        <p className="text-xs text-stone-500">
                          {elder.towns.name}
                        </p>
                      )}
                    </div>
                  </div>
                  {(elder.specialization_tags ?? []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(elder.specialization_tags as string[]).map(
                        (tag: string) => (
                          <span
                            key={tag}
                            className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs text-teal-800"
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 text-sm shadow-sm">
                {oh.date_recorded && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Recorded
                    </span>
                    <p className="mt-0.5 text-ink-900">
                      {new Date(oh.date_recorded).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                )}
                {interviewer?.display_name && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                      Interviewer
                    </span>
                    <p className="mt-0.5 text-ink-900">
                      {interviewer.display_name}
                    </p>
                  </div>
                )}
              </div>

              {story && (
                <div className="rounded-xl border border-teal-200 bg-teal-50 p-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Linked Story
                  </p>
                  <Link
                    href={`/stories/${story.slug}`}
                    className="font-semibold text-ink-900 transition hover:text-saffron-500"
                  >
                    {story.title}
                  </Link>
                  <Link
                    href={`/stories/${story.slug}`}
                    className="mt-2 block text-sm font-medium text-saffron-500 hover:underline"
                  >
                    Read the story &rarr;
                  </Link>
                </div>
              )}

              <ShareButton title={oh.title} />
            </div>
          </div>

          {/* Main */}
          <div className="order-1 lg:order-2 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
              <div className="border-b border-stone-100 p-6">
                <h1 className="text-2xl font-bold text-ink-900">{oh.title}</h1>
                {oh.description && (
                  <p className="mt-2 leading-relaxed text-stone-600">
                    {oh.description}
                  </p>
                )}
              </div>

              {oh.audio_url && (
                <div className="border-b border-stone-100 bg-saffron-500/5 px-6 py-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-saffron-500">
                    &#127897; Audio Recording
                  </p>
                  <audio
                    controls
                    className="w-full"
                    style={{ accentColor: "#EA580C" }}
                  >
                    <source src={oh.audio_url} type="audio/mpeg" />
                    <source src={oh.audio_url} type="audio/wav" />
                    Your browser does not support audio playback.
                  </audio>
                </div>
              )}

              <div className="p-6">
                <h2 className="mb-4 text-lg font-bold text-ink-900">
                  Transcript
                </h2>
                {paragraphs.length > 0 ? (
                  <div className="space-y-4">
                    {paragraphs.map((para, i) => (
                      <p key={i} className="leading-relaxed text-stone-700">
                        {para}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="italic text-stone-400">
                    No transcript available for this oral history.
                  </p>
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
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-900 transition hover:bg-stone-50"
    >
      Share This Story
    </button>
  );
}
