// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { eraMeta } from "@/lib/theme";
import {
  ScrollText, Feather, MapPin, ArrowRight, Landmark, Castle, Swords,
  Sunrise, Building2, Inbox,
} from "lucide-react";

const eraIcons = [Landmark, Castle, Swords, Building2, Landmark, Sunrise, Building2];

// Real era enum in chronological order — driven by eraMeta from src/lib/theme.ts
const eraOrder = [
  "ancient",
  "classical",
  "medieval",
  "mughal",
  "colonial",
  "post_independence",
  "timeless",
];

const eraDisplayNames: Record<string, string> = Object.fromEntries(
  eraOrder.map((era) => [era, (eraMeta as any)[era]?.label ?? era])
);

const eraYears: Record<string, string> = Object.fromEntries(
  eraOrder.map((era) => [era, (eraMeta as any)[era]?.period ?? ""])
);

async function getTimelineData(supabase: any) {
  const { data: stories } = await (supabase as any)
    .from("stories")
    .select(
      `id, title, slug, summary, era, story_type,
       towns(name, state),
       profiles(display_name)`
    )
    .eq("status", "published")
    .not("era", "is", null)
    .order("created_at", { ascending: true })
    .limit(200);

  // Group by era
  const grouped: Record<string, any[]> = {};
  for (const era of eraOrder) {
    grouped[era] = [];
  }

  (stories ?? []).forEach((s: any) => {
    const era = s.era?.toLowerCase().replace(/\s+/g, "_") ?? "timeless";
    const key = eraOrder.find((e) => era.includes(e) || e.includes(era)) ?? "timeless";
    if (grouped[key]) grouped[key].push(s);
  });

  return grouped;
}

export default async function TimelinePage({
  searchParams,
}: {
  searchParams: { era?: string };
}) {
  const supabase = await createServerSupabase();
  const grouped = await getTimelineData(supabase);
  const activeEra = searchParams.era ?? "all";

  const totalStories = Object.values(grouped).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="atlas-hero relative overflow-hidden">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <ScrollText className="h-7 w-7 text-gold-400" strokeWidth={1.25} />
          </div>
          <div className="eyebrow text-gold-300">Through the ages</div>
          <h1 className="mt-3 font-serif text-4xl lg:text-5xl text-white">Heritage Timeline</h1>
          <p className="mt-3 text-lg text-white/65 max-w-xl mx-auto">
            Journey through India&apos;s history — from ancient civilizations to modern times
          </p>
          <div className="mt-4 text-sm text-gold-300/80">
            {totalStories} stories across {eraOrder.length} eras
          </div>
        </div>
      </div>

      {/* Era Filter */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-teal-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-3 flex gap-2 overflow-x-auto">
          <a
            href="/timeline"
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeEra === "all"
                ? "bg-teal-900 text-white"
                : "bg-teal-50 text-teal-700 hover:bg-teal-100"
            }`}
          >
            All Eras
          </a>
          {eraOrder.map((era) => {
            const meta = (eraMeta as any)[era] ?? { color: "#EA580C" };
            const count = grouped[era].length;
            if (count === 0) return null;
            return (
              <a
                key={era}
                href={`/timeline?era=${era}`}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
                  activeEra === era ? "text-white shadow-sm" : "bg-teal-50 text-teal-700 hover:bg-teal-100"
                }`}
                style={
                  activeEra === era
                    ? { backgroundColor: meta.color ?? "#EA580C" }
                    : {}
                }
              >
                {eraDisplayNames[era]}
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeEra === era ? "bg-white/20" : "bg-teal-200 text-teal-700"
                  }`}
                >
                  {count}
                </span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Timeline Content */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        {eraOrder
          .filter((era) => {
            if (activeEra !== "all" && activeEra !== era) return false;
            return grouped[era].length > 0;
          })
          .map((era, eraIdx) => {
            const meta = (eraMeta as any)[era] ?? { color: "#EA580C", bg: "#FFF7ED" };
            const stories = grouped[era];
            const EraIcon = eraIcons[eraIdx] ?? ScrollText;

            return (
              <div key={era} className="mb-16">
                {/* Era Header */}
                <div className="flex items-center gap-4 mb-8">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0"
                    style={{ backgroundColor: meta.color ?? "#EA580C" }}
                  >
                    <EraIcon className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-teal-900">
                      {eraDisplayNames[era]}
                    </h2>
                    <p className="text-sm text-teal-700/60">{eraYears[era]}</p>
                  </div>
                  <div className="flex-1 h-px bg-teal-200 ml-4" />
                  <span className="text-sm text-teal-600 font-medium">{stories.length} stories</span>
                </div>

                {/* Stories in this era */}
                <div className="relative pl-8">
                  {/* Vertical line */}
                  <div
                    className="absolute left-3 top-0 bottom-0 w-0.5"
                    style={{ backgroundColor: meta.color + "40" ?? "#EA580C40" }}
                  />

                  <div className="space-y-5">
                    {stories.map((story: any, i: number) => (
                      <div key={story.id} className="relative group">
                        {/* Timeline dot */}
                        <div
                          className="absolute -left-5 top-4 w-3 h-3 rounded-full border-2 border-white shadow-sm group-hover:scale-125 transition-transform"
                          style={{ backgroundColor: meta.color ?? "#EA580C" }}
                        />

                        <Link
                          href={`/stories/${story.slug}`}
                          className="block bg-white rounded-xl border border-teal-100 p-5 shadow-sm hover:shadow-md hover:border-teal-200 transition-all"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div
                                className="text-xs font-mono font-semibold mb-1.5 px-2 py-0.5 rounded w-fit"
                                style={{
                                  backgroundColor: (meta.color ?? "#EA580C") + "20",
                                  color: meta.color ?? "#EA580C",
                                }}
                              >
                                {eraYears[era]}
                              </div>
                              <h3 className="font-semibold text-teal-900 group-hover:text-teal-700 transition-colors">
                                {story.title}
                              </h3>
                              <p className="text-sm text-teal-700/60 mt-1 line-clamp-2">
                                {story.summary}
                              </p>
                              <div className="flex items-center gap-3 mt-2 text-xs text-teal-600/70">
                                {story.towns && (
                                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {story.towns.name}, {story.towns.state}</span>
                                )}
                                {story.story_type && (
                                  <span
                                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${
                                      story.story_type === "documented"
                                        ? "bg-teal-100 text-teal-700"
                                        : "bg-maroon-100 text-maroon-600"
                                    }`}
                                  >
                                    {story.story_type === "documented" ? (
                                      <><ScrollText className="h-3 w-3" strokeWidth={2} /> Documented</>
                                    ) : (
                                      <><Feather className="h-3 w-3" strokeWidth={2} /> Legend</>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-teal-400 group-hover:translate-x-1 transition-transform mt-1 flex-shrink-0" />
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

        {/* Empty state */}
        {eraOrder.every(
          (era) =>
            (activeEra !== "all" && activeEra !== era) || grouped[era].length === 0
        ) && (
          <div className="text-center py-16 text-teal-700/50">
            <Inbox className="mx-auto h-10 w-10 mb-4 text-teal-300" strokeWidth={1.25} />
            <p className="text-lg font-medium">No stories in this era yet</p>
            <p className="text-sm mt-2">Be the first to document this period!</p>
            <Link
              href="/contribute"
              className="inline-block mt-4 px-6 py-2.5 bg-teal-600 text-white rounded-full text-sm font-medium hover:bg-teal-700 transition-colors"
            >
              Contribute a Story
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
