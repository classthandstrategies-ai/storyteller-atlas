// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { ArrowLeft, Building2, ScrollText, MapPin } from "lucide-react";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps) {
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("dynasties").select("name").eq("id", params.id).single();
  return { title: data ? `${data.name} – Storyteller Atlas` : "Dynasty – Storyteller Atlas" };
}

export default async function DynastyDetailPage({ params }: PageProps) {
  const supabase = await createServerSupabase();

  const [dynastyRes, townsRes] = await Promise.all([
    supabase.from("dynasties").select("*").eq("id", params.id).single(),
    supabase
      .from("town_dynasties")
      .select("towns(id, name, region, state)")
      .eq("dynasty_id", params.id),
  ]);

  const dynasty = dynastyRes.data;
  if (!dynasty) notFound();

  const towns = (townsRes.data ?? []).map((td: any) => td.towns).filter(Boolean);

  // Fetch stories from matching era
  const startYear = dynasty.start_year ?? 0;
  const endYear = dynasty.end_year ?? 9999;
  const { data: stories } = await supabase
    .from("stories")
    .select("id, title, era, town_id, towns(name)")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(12);

  const eraStories = (stories ?? []).filter((s: any) => {
    if (!s.era) return false;
    const eraYear = parseInt(s.era);
    return !isNaN(eraYear) && eraYear >= startYear && eraYear <= endYear;
  });

  // Timeline: show dynasty span in context of 0–2000 CE
  const timelineStart = 0;
  const timelineEnd = 2000;
  const span = timelineEnd - timelineStart;
  const dynastyLeft = Math.max(0, ((startYear - timelineStart) / span) * 100);
  const dynastyWidth = Math.min(100 - dynastyLeft, ((endYear - startYear) / span) * 100);

  const accentColor = dynasty.color_hex ?? "#DAA520";

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Hero */}
      <div
        className="py-14 px-6"
        style={{ background: `linear-gradient(135deg, ${accentColor}22 0%, #FFFDF7 100%)` }}
      >
        <div className="max-w-5xl mx-auto">
          <Link href="/explore/dynasties" className="group mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-teal-700">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> All Dynasties
          </Link>
          <div className="flex items-start gap-4">
            <div
              className="w-5 h-16 rounded-full flex-shrink-0 mt-1"
              style={{ backgroundColor: accentColor }}
            />
            <div>
              <h1
                className="text-4xl font-bold text-ink-900"
                style={{ fontFamily: "Georgia, serif" }}
              >
                {dynasty.name}
              </h1>
              <p className="text-teal-700 mt-1 text-lg">
                {dynasty.start_year ?? "?"} – {dynasty.end_year ?? "present"}
                {dynasty.region && ` • ${dynasty.region}`}
              </p>
            </div>
          </div>
          {dynasty.description && (
            <p className="mt-5 text-ink-900 text-base leading-relaxed max-w-3xl">
              {dynasty.description}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
        {/* Timeline visualization */}
        <section>
          <h2
            className="text-xl font-semibold text-ink-900 mb-4"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Timeline Span
          </h2>
          <div className="bg-teal-50 rounded-xl p-5 border border-teal-100">
            <div className="flex justify-between text-xs text-teal-600 mb-2">
              <span>0 CE</span>
              <span>500 CE</span>
              <span>1000 CE</span>
              <span>1500 CE</span>
              <span>2000 CE</span>
            </div>
            <div className="relative h-8 bg-teal-100 rounded-full overflow-hidden">
              {/* Background ticks */}
              {[25, 50, 75].map((pct) => (
                <div
                  key={pct}
                  className="absolute top-0 bottom-0 w-px bg-teal-200"
                  style={{ left: `${pct}%` }}
                />
              ))}
              {/* Dynasty span */}
              <div
                className="absolute top-1 bottom-1 rounded-full flex items-center justify-center"
                style={{
                  left: `${dynastyLeft}%`,
                  width: `${Math.max(dynastyWidth, 2)}%`,
                  backgroundColor: accentColor,
                }}
              >
                <span className="text-white text-xs font-medium px-1 truncate hidden sm:block">
                  {dynasty.name}
                </span>
              </div>
            </div>
            <p className="text-xs text-teal-600 mt-2 text-center">
              Ruled for approx.{" "}
              {dynasty.start_year && dynasty.end_year
                ? `${dynasty.end_year - dynasty.start_year} years`
                : "an unknown period"}
            </p>
          </div>
        </section>

        {/* Towns */}
        {towns.length > 0 && (
          <section>
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-ink-900">
              <Building2 className="h-5 w-5 text-teal-700" strokeWidth={1.75} /> Towns Under This Dynasty
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {towns.map((town: any) => (
                <Link
                  key={town.id}
                  href={`/explore/towns/${town.id}`}
                  className="block bg-white rounded-lg p-3 border border-teal-100 hover:border-teal-300 hover:shadow-sm transition-all"
                >
                  <p className="flex items-center gap-1.5 text-sm font-medium text-ink-900">
                    <MapPin className="h-3.5 w-3.5 text-teal-600" strokeWidth={1.75} /> {town.name}
                  </p>
                  {town.state && (
                    <p className="mt-0.5 text-xs text-ink-400">{town.state}</p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Stories from this era */}
        {eraStories.length > 0 && (
          <section>
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl text-ink-900">
              <ScrollText className="h-5 w-5 text-teal-700" strokeWidth={1.75} /> Stories from This Era
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {eraStories.map((story: any) => (
                <Link
                  key={story.id}
                  href={`/stories/${story.id}`}
                  className="block bg-white rounded-lg p-4 border border-teal-100 hover:border-saffron-500 hover:shadow-sm transition-all"
                >
                  <p
                    className="font-medium text-ink-900 text-sm line-clamp-2"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    {story.title}
                  </p>
                  {story.towns?.name && (
                    <p className="text-xs text-teal-600 mt-1">{story.towns.name}</p>
                  )}
                  {story.era && (
                    <p className="text-xs text-gray-400 mt-1">{story.era}</p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {towns.length === 0 && eraStories.length === 0 && (
          <div className="py-12 text-center text-ink-500">
            <ScrollText className="mx-auto mb-3 h-9 w-9 text-ink-300" strokeWidth={1.25} />
            <p>No towns or stories documented for this dynasty yet.</p>
            <Link
              href="/contribute"
              className="text-saffron-500 underline mt-2 inline-block text-sm"
            >
              Be the first to contribute
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
