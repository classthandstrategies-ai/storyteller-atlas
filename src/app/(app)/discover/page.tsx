import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { eraMeta } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { SurpriseMeButton } from "./_components/SurpriseMeButton";
import {
  Calendar, TrendingUp, Landmark, Tag, Leaf, Cloud, Sun, Snowflake,
  type LucideIcon,
} from "lucide-react";

function getSeason(month: number): { name: string; Icon: LucideIcon; festivals: string[] } {
  if (month >= 3 && month <= 5) return { name: "Spring (Vasant)", Icon: Leaf, festivals: ["Holi", "Gudi Padwa", "Baisakhi"] };
  if (month >= 6 && month <= 8) return { name: "Monsoon (Varsha)", Icon: Cloud, festivals: ["Rath Yatra", "Teej", "Onam"] };
  if (month >= 9 && month <= 11) return { name: "Autumn (Sharad)", Icon: Sun, festivals: ["Navratri", "Dussehra", "Diwali"] };
  return { name: "Winter (Hemant/Shishir)", Icon: Snowflake, festivals: ["Makar Sankranti", "Lohri", "Pongal"] };
}

export default async function DiscoverPage() {
  const supabase = await createServerSupabase();
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    { data: todayEvents },
    { data: trendingStories },
    { data: dynasties },
    { data: tagData },
  ] = await Promise.all([
    supabase
      .from("town_timeline_events")
      .select("id, title, description, event_date, era, towns(name)")
      .filter("event_date", "not.is", null)
      .limit(3),
    supabase
      .from("stories")
      .select("id, title, view_count, created_at, towns(name), categories")
      .eq("status", "published")
      .gte("created_at", sevenDaysAgo)
      .order("view_count", { ascending: false })
      .limit(6),
    supabase
      .from("dynasties")
      .select("id, name, period, description, color")
      .limit(4),
    supabase
      .from("story_tags")
      .select("tag")
      .limit(200),
  ]);

  const season = getSeason(month);

  // Build tag frequency map
  const tagFreq: Record<string, number> = {};
  (tagData ?? []).forEach((row: any) => {
    const t = row.tag as string;
    tagFreq[t] = (tagFreq[t] ?? 0) + 1;
  });
  const sortedTags = Object.entries(tagFreq).sort((a, b) => b[1] - a[1]).slice(0, 30);
  const maxFreq = sortedTags[0]?.[1] ?? 1;

  return (
    <main className="min-h-screen bg-ink-50 py-10 px-4 max-w-5xl mx-auto space-y-12">
      <div>
        <div className="eyebrow rule-gold text-saffron-600">Explore</div>
        <h1 className="mt-3 font-serif text-3xl lg:text-4xl text-ink-900">Let the archive surprise you.</h1>
        <p className="mt-2 text-base text-ink-500">A story of the day, and a doorway to places you&apos;d never think to search.</p>
      </div>

      {/* On This Day */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-xl font-serif font-semibold text-ink-900">
            <Calendar className="h-5 w-5 text-saffron-600" strokeWidth={1.5} />
            On This Day
            <span className="ml-2 text-sm font-normal text-gray-500">
              {now.toLocaleDateString("en-IN", { month: "long", day: "numeric" })}
            </span>
          </h2>
          <Link href="/discover/today" className="text-sm text-saffron-500 hover:underline">See all</Link>
        </div>
        {todayEvents && todayEvents.length > 0 ? (
          <div className="grid sm:grid-cols-3 gap-4">
            {todayEvents.map((ev: any) => (
              <div key={ev.id} className="bg-white border border-teal-200 rounded-xl p-4">
                <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 mb-2 inline-block">
                  {ev.era ?? "Historical"}
                </span>
                <p className="font-semibold text-ink-900 text-sm leading-snug">{ev.title}</p>
                {ev.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ev.description}</p>}
                {ev.towns?.name && <p className="text-xs text-saffron-500 mt-2">{ev.towns.name}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No recorded events for today. <Link href="/discover/today" className="text-saffron-500 hover:underline">Explore nearby dates</Link></p>
        )}
      </section>

      {/* Current Season */}
      <section className="bg-teal-50 border border-teal-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-teal-700">
            <season.Icon className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <div>
            <h2 className="font-serif text-lg font-semibold text-ink-900">{season.name}</h2>
            <p className="text-sm text-ink-500">Festivals this season</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {season.festivals.map((f) => (
            <Link
              key={f}
              href={"/discover?tag=" + encodeURIComponent(f)}
              className="px-3 py-1 bg-white border border-teal-300 rounded-full text-sm text-ink-900 hover:bg-teal-100 transition-colors"
            >
              {f}
            </Link>
          ))}
        </div>
      </section>

      {/* Surprise Me */}
      <section className="flex flex-col items-center py-6 bg-white border border-gray-200 rounded-2xl">
        <p className="text-ink-900 font-medium mb-3">Feeling adventurous?</p>
        <SurpriseMeButton />
      </section>

      {/* Trending Stories */}
      <section>
        <h2 className="flex items-center gap-2 text-xl font-serif font-semibold text-ink-900 mb-4">
          <TrendingUp className="h-5 w-5 text-saffron-600" strokeWidth={1.5} /> Trending This Week
        </h2>
        {trendingStories && trendingStories.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trendingStories.map((story: any) => (
              <Link key={story.id} href={"/stories/" + story.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:border-saffron-500 transition-colors group">
                <p className="font-semibold text-ink-900 text-sm group-hover:text-saffron-500 line-clamp-2 leading-snug">{story.title}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{story.towns?.name ?? "Unknown town"}</span>
                  <span className="text-xs text-gray-400">{(story.view_count ?? 0).toLocaleString()} views</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No trending stories this week yet.</p>
        )}
      </section>

      {/* Dynasty Browser */}
      {dynasties && dynasties.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-xl font-serif font-semibold text-ink-900">
              <Landmark className="h-5 w-5 text-saffron-600" strokeWidth={1.5} /> Browse by Dynasty
            </h2>
            <Link href="/dynasties" className="text-sm text-saffron-600 hover:underline">All dynasties</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {dynasties.map((dynasty: any) => (
              <Link
                key={dynasty.id}
                href={"/dynasties/" + dynasty.id}
                className="bg-white border border-gray-200 rounded-xl p-4 hover:border-saffron-500 transition-colors"
                style={{ borderTopColor: dynasty.color ?? "#EA580C", borderTopWidth: 3 }}
              >
                <p className="font-semibold text-ink-900 text-sm">{dynasty.name}</p>
                {dynasty.period && <p className="text-xs text-gray-500 mt-0.5">{dynasty.period}</p>}
                {dynasty.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{dynasty.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Tag Cloud */}
      {sortedTags.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-serif font-semibold text-ink-900 mb-4">
            <Tag className="h-5 w-5 text-saffron-600" strokeWidth={1.5} /> Popular Tags
          </h2>
          <div className="flex flex-wrap gap-2">
            {sortedTags.map(([tag, freq]) => {
              const scale = 0.7 + (freq / maxFreq) * 0.8;
              return (
                <Link
                  key={tag}
                  href={"/discover?tag=" + encodeURIComponent(tag)}
                  style={{ fontSize: Math.round(12 * scale) + "px" }}
                  className="px-3 py-1 bg-white border border-gray-200 rounded-full text-ink-900 hover:bg-teal-50 hover:border-saffron-500 hover:text-saffron-500 transition-colors"
                >
                  {tag}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
