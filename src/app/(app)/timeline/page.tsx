// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { eraMeta } from "@/lib/theme";
import {
  ScrollText,
  Feather,
  MapPin,
  ArrowRight,
  Landmark,
  Castle,
  Swords,
  Sunrise,
  Building2,
  Inbox,
} from "lucide-react";

const eraIcons = [
  Landmark,
  Castle,
  Swords,
  Building2,
  Landmark,
  Sunrise,
  Building2,
];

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
    const key =
      eraOrder.find((e) => era.includes(e) || e.includes(era)) ?? "timeless";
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

  const totalStories = Object.values(grouped).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="atlas-hero relative overflow-hidden">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-5xl px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <ScrollText className="h-7 w-7 text-gold-400" strokeWidth={1.25} />
          </div>
          <div className="eyebrow text-gold-300">Through the ages</div>
          <h1 className="mt-3 font-serif text-4xl text-white lg:text-5xl">
            Walk through the ages.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-white/65">
            From the ancient world to the present, era by era.
          </p>
          <div className="mt-4 text-sm text-gold-300/80">
            {totalStories} stories across {eraOrder.length} eras
          </div>
        </div>
      </div>

      {/* Era Filter */}
      <div className="sticky top-0 z-10 border-b border-teal-100 bg-white/95 shadow-sm backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-6 py-3">
          <a
            href="/timeline"
            className={`flex-shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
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
                className={`flex flex-shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  activeEra === era
                    ? "text-white shadow-sm"
                    : "bg-teal-50 text-teal-700 hover:bg-teal-100"
                }`}
                style={
                  activeEra === era
                    ? { backgroundColor: meta.color ?? "#EA580C" }
                    : {}
                }
              >
                {eraDisplayNames[era]}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs ${
                    activeEra === era
                      ? "bg-white/20"
                      : "bg-teal-200 text-teal-700"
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
      <div className="mx-auto max-w-5xl px-6 py-12">
        {eraOrder
          .filter((era) => {
            if (activeEra !== "all" && activeEra !== era) return false;
            return grouped[era].length > 0;
          })
          .map((era, eraIdx) => {
            const meta = (eraMeta as any)[era] ?? {
              color: "#EA580C",
              bg: "#FFF7ED",
            };
            const stories = grouped[era];
            const EraIcon = eraIcons[eraIdx] ?? ScrollText;

            return (
              <div key={era} className="mb-16">
                {/* Era Header */}
                <div className="mb-8 flex items-center gap-4">
                  <div
                    className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-white shadow-sm"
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
                  <div className="ml-4 h-px flex-1 bg-teal-200" />
                  <span className="text-sm font-medium text-teal-600">
                    {stories.length} stories
                  </span>
                </div>

                {/* Stories in this era */}
                <div className="relative pl-8">
                  {/* Vertical line */}
                  <div
                    className="absolute bottom-0 left-3 top-0 w-0.5"
                    style={{
                      backgroundColor: meta.color + "40" ?? "#EA580C40",
                    }}
                  />

                  <div className="space-y-5">
                    {stories.map((story: any, _i: number) => (
                      <div key={story.id} className="group relative">
                        {/* Timeline dot */}
                        <div
                          className="absolute -left-5 top-4 h-3 w-3 rounded-full border-2 border-white shadow-sm transition-transform group-hover:scale-125"
                          style={{ backgroundColor: meta.color ?? "#EA580C" }}
                        />

                        <Link
                          href={`/stories/${story.slug}`}
                          className="block rounded-xl border border-teal-100 bg-white p-5 shadow-sm transition-all hover:border-teal-200 hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div
                                className="mb-1.5 w-fit rounded px-2 py-0.5 font-mono text-xs font-semibold"
                                style={{
                                  backgroundColor:
                                    (meta.color ?? "#EA580C") + "20",
                                  color: meta.color ?? "#EA580C",
                                }}
                              >
                                {eraYears[era]}
                              </div>
                              <h3 className="font-semibold text-teal-900 transition-colors group-hover:text-teal-700">
                                {story.title}
                              </h3>
                              <p className="mt-1 line-clamp-2 text-sm text-teal-700/60">
                                {story.summary}
                              </p>
                              <div className="mt-2 flex items-center gap-3 text-xs text-teal-600/70">
                                {story.towns && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />{" "}
                                    {story.towns.name}, {story.towns.state}
                                  </span>
                                )}
                                {story.story_type && (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 ${
                                      story.story_type === "documented"
                                        ? "bg-teal-100 text-teal-700"
                                        : "bg-maroon-100 text-maroon-600"
                                    }`}
                                  >
                                    {story.story_type === "documented" ? (
                                      <>
                                        <ScrollText
                                          className="h-3 w-3"
                                          strokeWidth={2}
                                        />{" "}
                                        Documented
                                      </>
                                    ) : (
                                      <>
                                        <Feather
                                          className="h-3 w-3"
                                          strokeWidth={2}
                                        />{" "}
                                        Legend
                                      </>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                            <ArrowRight className="mt-1 h-4 w-4 flex-shrink-0 text-teal-400 transition-transform group-hover:translate-x-1" />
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
            (activeEra !== "all" && activeEra !== era) ||
            grouped[era].length === 0
        ) && (
          <div className="py-16 text-center text-teal-700/50">
            <Inbox
              className="mx-auto mb-4 h-10 w-10 text-teal-300"
              strokeWidth={1.25}
            />
            <p className="text-lg font-medium">No stories in this era yet.</p>
            <p className="mt-2 text-sm">
              Be the first to document this period.
            </p>
            <Link
              href="/contribute"
              className="mt-4 inline-block rounded-full bg-teal-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-700"
            >
              Contribute a Story
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
