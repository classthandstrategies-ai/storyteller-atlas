import { createServerSupabase } from "@/lib/supabase/server";
import { eraMeta, categoryMeta, type Category } from "@/lib/theme";
import { categoryIcon } from "@/lib/icons";
import StoryCard from "@/components/stories/StoryCard";
import Link from "next/link";
import {
  ScrollText,
  Feather,
  Clock,
  Flame,
  BadgeCheck,
  BookOpen,
} from "lucide-react";

interface ExplorePageProps {
  searchParams: {
    era?: string;
    category?: string;
    story_type?: string;
    sort?: string;
    page?: string;
    q?: string;
    tag?: string;
  };
}

const PAGE_SIZE = 12;

const ERAS = Object.entries(eraMeta ?? {});
const CATEGORIES = Object.entries(categoryMeta ?? {});

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const supabase = await createServerSupabase();

  const era = searchParams.era ?? "";
  const category = searchParams.category ?? "";
  const story_type = searchParams.story_type ?? "";
  const sort = searchParams.sort ?? "recent";
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10));
  const q = searchParams.q ?? "";
  const tag = searchParams.tag ?? "";

  const offset = (page - 1) * PAGE_SIZE;

  let query = supabase.from("stories").select(
    `
      id, title, slug, summary, category, story_type, era,
      header_image_url, created_at, view_count,
      towns ( name )
    `,
    { count: "exact" }
  );

  if (q) query = query.ilike("title", `%${q}%`);
  if (era) query = query.eq("era", era);
  if (category) query = query.eq("category", category);
  if (story_type) query = query.eq("story_type", story_type);
  if (tag) query = query.contains("tags", [tag]);

  if (sort === "popular")
    query = query.order("view_count", { ascending: false });
  else if (sort === "verified")
    query = query
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  query = query.range(offset, offset + PAGE_SIZE - 1);

  const { data: stories, count } = await query;

  const total = count ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const buildUrl = (overrides: Record<string, string>) => {
    const params = new URLSearchParams();
    const merged = {
      era,
      category,
      story_type,
      sort,
      page: String(page),
      q,
      tag,
      ...overrides,
    };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    return `/explore?${params.toString()}`;
  };

  const TYPE_OPTIONS = [
    { val: "", label: "All", Icon: null },
    { val: "documented", label: "Documented", Icon: ScrollText },
    { val: "legend", label: "Legend", Icon: Feather },
  ];
  const SORT_OPTIONS = [
    { val: "recent", label: "Recent", Icon: Clock },
    { val: "popular", label: "Popular", Icon: Flame },
    { val: "verified", label: "Verified", Icon: BadgeCheck },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <div className="eyebrow rule-gold text-saffron-600">
            Browse the Atlas
          </div>
          <h1 className="mt-3 font-serif text-4xl text-ink-900 lg:text-5xl">
            Find a thread, and pull.
          </h1>
          <p className="mt-2 text-base text-ink-500">
            Browse the archive by theme, era, dynasty, or place.
          </p>
        </div>

        {/* Filter bar */}
        <div className="card-engraved mb-8 space-y-4 rounded-2xl bg-card p-5">
          {/* Story type toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow w-24 text-ink-400">Type</span>
            <div className="flex flex-wrap gap-1.5">
              {TYPE_OPTIONS.map(({ val, label, Icon }) => (
                <Link
                  key={val}
                  href={buildUrl({ story_type: val, page: "1" })}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
                    story_type === val
                      ? "border-saffron-500 bg-saffron-500 text-white"
                      : "border-ink-200 bg-ink-50 text-ink-600 hover:border-saffron-300 hover:text-saffron-600"
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={2} />}
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow w-24 text-ink-400">Sort</span>
            <div className="flex flex-wrap gap-1.5">
              {SORT_OPTIONS.map(({ val, label, Icon }) => (
                <Link
                  key={val}
                  href={buildUrl({ sort: val, page: "1" })}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
                    sort === val
                      ? "border-maroon-600 bg-maroon-600 text-white"
                      : "border-ink-200 bg-ink-50 text-ink-600 hover:border-maroon-300 hover:text-maroon-600"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Era filter */}
          {ERAS.length > 0 && (
            <div className="flex flex-wrap items-start gap-2">
              <span className="eyebrow w-24 pt-1 text-ink-400">Era</span>
              <div className="flex flex-wrap gap-1.5">
                <Link
                  href={buildUrl({ era: "", page: "1" })}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    !era
                      ? "border-gold-500 bg-gold-500 text-white"
                      : "border-ink-200 bg-ink-50 text-ink-600 hover:border-gold-400"
                  }`}
                >
                  All Eras
                </Link>
                {ERAS.map(([key, meta]: [string, any]) => (
                  <Link
                    key={key}
                    href={buildUrl({ era: key, page: "1" })}
                    className="rounded-full border px-3 py-1 text-xs font-medium transition-all"
                    style={
                      era === key
                        ? {
                            backgroundColor: meta.color,
                            color: "#FFFFFF",
                            borderColor: meta.color,
                          }
                        : { borderColor: "#E8DCC8" }
                    }
                  >
                    <span className={era === key ? "" : "text-ink-600"}>
                      {meta.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Category filter */}
          {CATEGORIES.length > 0 && (
            <div className="flex flex-wrap items-start gap-2">
              <span className="eyebrow w-24 pt-1 text-ink-400">Category</span>
              <div className="flex flex-wrap gap-1.5">
                <Link
                  href={buildUrl({ category: "", page: "1" })}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    !category
                      ? "border-gold-500 bg-gold-500 text-white"
                      : "border-ink-200 bg-ink-50 text-ink-600 hover:border-gold-400"
                  }`}
                >
                  All
                </Link>
                {CATEGORIES.map(([key, meta]: [string, any]) => {
                  const CatIcon = categoryIcon[key as Category] ?? ScrollText;
                  const activeCat = category === key;
                  return (
                    <Link
                      key={key}
                      href={buildUrl({ category: key, page: "1" })}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                        activeCat
                          ? "border-maroon-600 bg-maroon-600 text-white"
                          : "border-ink-200 bg-ink-50 text-ink-600 hover:border-maroon-300 hover:text-maroon-600"
                      }`}
                    >
                      <CatIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {meta.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Active tag filter */}
        {tag && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-ink-500">Showing tag:</span>
            <span className="rounded-full border border-saffron-200 bg-saffron-50 px-3 py-1 text-sm font-medium text-saffron-700">
              {tag}
            </span>
            <Link
              href={buildUrl({ tag: "", page: "1" })}
              className="text-xs text-ink-400 hover:underline"
            >
              Clear
            </Link>
          </div>
        )}

        {/* Story grid */}
        {!stories || stories.length === 0 ? (
          <div className="card-engraved rounded-2xl bg-card py-24 text-center">
            <BookOpen
              className="mx-auto h-10 w-10 text-ink-300"
              strokeWidth={1.25}
            />
            <h3 className="mt-5 font-serif text-2xl text-ink-900">
              No stories found
            </h3>
            <p className="mt-1 text-sm text-ink-500">
              Try adjusting your filters or exploring a different era.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-flex items-center rounded-full bg-saffron-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-saffron-600"
            >
              Clear all filters
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story: any) => (
                <StoryCard
                  key={story.id}
                  id={story.id}
                  title={story.title}
                  slug={story.slug}
                  summary={story.summary}
                  category={story.category}
                  story_type={story.story_type}
                  era={story.era}
                  header_image_url={story.header_image_url}
                  created_at={story.created_at}
                  view_count={story.view_count}
                  town_name={story.towns?.name}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={buildUrl({ page: String(page - 1) })}
                    className="rounded-lg border border-ink-200 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-600 transition-colors hover:border-teal-300 hover:text-teal-700"
                  >
                    Previous
                  </Link>
                )}
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const p = i + 1;
                    return (
                      <Link
                        key={p}
                        href={buildUrl({ page: String(p) })}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                          page === p
                            ? "bg-saffron-500 text-white"
                            : "border border-ink-200 bg-ink-50 text-ink-600 hover:border-teal-300 hover:text-teal-700"
                        }`}
                      >
                        {p}
                      </Link>
                    );
                  })}
                </div>
                {page < totalPages && (
                  <Link
                    href={buildUrl({ page: String(page + 1) })}
                    className="rounded-lg border border-ink-200 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-600 transition-colors hover:border-teal-300 hover:text-teal-700"
                  >
                    Next
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
