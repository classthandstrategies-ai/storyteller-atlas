// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { Tag, Search } from "lucide-react";

export const metadata = { title: "Explore Tags – Storyteller Atlas" };

interface TagCount {
  tag: string;
  count: number;
}

export default async function TagsPage() {
  const supabase = await createServerSupabase();
  const { data: tagRows } = await supabase.from("story_tags").select("tag");

  // Count tag frequency
  const countMap: Record<string, number> = {};
  for (const row of tagRows ?? []) {
    if (row.tag) {
      countMap[row.tag] = (countMap[row.tag] ?? 0) + 1;
    }
  }

  const tags: TagCount[] = Object.entries(countMap)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  const maxCount = tags[0]?.count ?? 1;
  const minFontSize = 12;
  const maxFontSize = 40;

  // Top 20 for popular pills
  const topTags = tags.slice(0, 20);

  function fontSize(count: number) {
    const ratio = count / maxCount;
    return Math.round(minFontSize + ratio * (maxFontSize - minFontSize));
  }

  function tagColor(count: number) {
    const ratio = count / maxCount;
    if (ratio > 0.7) return "#880E4F";
    if (ratio > 0.4) return "#EA580C";
    if (ratio > 0.2) return "#DAA520";
    return "#6B5B45";
  }

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Header */}
      <div className="atlas-hero relative overflow-hidden px-6 py-14">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="eyebrow rule-gold text-gold-300">
            Themes &amp; traditions
          </div>
          <h1 className="mt-3 flex items-center gap-3 font-serif text-4xl text-white lg:text-5xl">
            <Tag className="h-8 w-8 text-gold-400" strokeWidth={1.5} /> Explore
            Tags
          </h1>
          <p className="mt-3 max-w-xl text-lg font-light text-white/65">
            Discover stories by topic, theme, and tradition
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Search */}
        <form className="mb-8">
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
              strokeWidth={1.75}
            />
            <input
              type="search"
              name="q"
              placeholder="Search tags…"
              className="w-full rounded-lg border border-ink-200 bg-card py-2.5 pl-10 pr-24 text-ink-900 focus:outline-none focus:ring-2 focus:ring-saffron-500"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-saffron-500 px-3 py-1 text-sm font-medium text-white transition-colors hover:bg-saffron-600"
            >
              Search
            </button>
          </div>
        </form>

        {/* Tag Cloud */}
        <section className="mb-10">
          <div className="eyebrow rule-gold text-saffron-600">Tag Cloud</div>
          <h2 className="mb-4 mt-3 font-serif text-2xl text-ink-900">
            Browse by frequency
          </h2>
          {tags.length === 0 ? (
            <div className="py-12 text-center text-ink-500">
              <Tag
                className="mx-auto mb-3 h-9 w-9 text-ink-300"
                strokeWidth={1.25}
              />
              <p>No tags yet. Start contributing stories!</p>
            </div>
          ) : (
            <div className="card-engraved flex min-h-[200px] flex-wrap items-center justify-center gap-3 rounded-xl bg-card p-8">
              {tags.map(({ tag, count }) => (
                <Link
                  key={tag}
                  href={`/explore?tag=${encodeURIComponent(tag)}`}
                  className="inline-block font-medium leading-tight transition-opacity hover:opacity-80"
                  style={{
                    fontSize: `${fontSize(count)}px`,
                    color: tagColor(count),
                  }}
                  title={`${count} ${count === 1 ? "story" : "stories"}`}
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Popular Tags as pills */}
        {topTags.length > 0 && (
          <section>
            <div className="eyebrow rule-gold text-saffron-600">
              Most popular
            </div>
            <h2 className="mb-4 mt-3 font-serif text-2xl text-ink-900">
              Frequently told themes
            </h2>
            <div className="flex flex-wrap gap-2">
              {topTags.map(({ tag, count }) => (
                <Link
                  key={tag}
                  href={`/explore?tag=${encodeURIComponent(tag)}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-3 py-1.5 text-sm text-ink-700 transition-colors hover:border-maroon-500 hover:bg-maroon-500 hover:text-white"
                >
                  <span>{tag}</span>
                  <span className="rounded-full bg-ink-200 px-1.5 py-0.5 text-xs text-ink-600 transition-colors group-hover:bg-white/20 group-hover:text-white">
                    {count}
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-4 text-xs text-ink-400">
              {tags.length} unique tags across all stories
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
