import { globalSearch } from "@/server/actions/search";
import StoryCard from "@/components/stories/StoryCard";
import Link from "next/link";
import {
  Search,
  Leaf,
  ScrollText,
  Landmark,
  Map,
  ArrowRight,
} from "lucide-react";

interface SearchPageProps {
  searchParams: { q?: string; tab?: string };
}

function highlightText(text: string, query: string): React.ReactNode {
  if (!query || !text) return text;
  const regex = new RegExp(
    `(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "gi"
  );
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark
        key={i}
        style={{
          backgroundColor: "#FEF08A",
          color: "#1A0F00",
          borderRadius: "2px",
          padding: "0 1px",
        }}
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const q = searchParams.q ?? "";
  const activeTab = searchParams.tab ?? "all";

  let results: {
    stories?: any[];
    towns?: any[];
    tours?: any[];
    elders?: any[];
  } = {};

  if (q.trim()) {
    try {
      results = await globalSearch(q);
    } catch {
      results = {};
    }
  }

  const stories = results.stories ?? [];
  const towns = results.towns ?? [];
  const tours = results.tours ?? [];
  const elders = results.elders ?? [];

  const totalAll = stories.length + towns.length + tours.length + elders.length;

  const tabs = [
    { id: "all", label: "All", count: totalAll },
    { id: "stories", label: "Stories", count: stories.length },
    { id: "towns", label: "Towns", count: towns.length },
    { id: "tours", label: "Tours", count: tours.length },
    { id: "elders", label: "Elders", count: elders.length },
  ];

  const buildUrl = (tab: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("tab", tab);
    return `/search?${params.toString()}`;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFDF7" }}>
      <div className="mx-auto max-w-5xl px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1
            className="mb-2 text-4xl font-bold"
            style={{ fontFamily: "Georgia, serif", color: "#1A0F00" }}
          >
            What are you looking for?
          </h1>
          {q ? (
            <p className="text-base" style={{ color: "#6B5744" }}>
              Showing results for &ldquo;<strong>{q}</strong>&rdquo;
              {totalAll > 0 && ` — ${totalAll} found`}
            </p>
          ) : (
            <p className="text-base" style={{ color: "#6B5744" }}>
              Search every story, town, and elder in the Atlas.
            </p>
          )}
        </div>

        {/* Search bar */}
        <form action="/search" method="get" className="mb-8">
          <div className="flex gap-3">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search stories, towns, elders..."
              className="flex-1 rounded-xl px-5 py-3 text-sm outline-none"
              style={{
                border: "1px solid #D4B896",
                backgroundColor: "#FEFCF5",
                color: "#1A0F00",
              }}
            />
            <button
              type="submit"
              className="rounded-xl px-6 py-3 text-sm font-semibold"
              style={{ backgroundColor: "#F97316", color: "#FFFDF7" }}
            >
              Search
            </button>
          </div>
        </form>

        {!q.trim() ? (
          <div
            className="rounded-2xl py-24 text-center"
            style={{ backgroundColor: "#FAF5EB", border: "1px solid #E8D5B0" }}
          >
            <Search
              className="mx-auto mb-4 h-12 w-12"
              style={{ color: "#D4B896" }}
              strokeWidth={1.25}
            />
            <h3
              className="mb-2 text-xl font-semibold"
              style={{ fontFamily: "Georgia, serif", color: "#1A0F00" }}
            >
              What are you looking for?
            </h3>
            <p className="text-sm" style={{ color: "#6B5744" }}>
              Search every story, town, and elder in the Atlas.
            </p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="mb-8 flex gap-1 overflow-x-auto pb-1">
              {tabs.map(({ id, label, count }) => (
                <Link
                  key={id}
                  href={buildUrl(id)}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all"
                  style={{
                    backgroundColor: activeTab === id ? "#F97316" : "#FFFDF7",
                    color: activeTab === id ? "#FFFDF7" : "#6B5744",
                    border:
                      activeTab === id
                        ? "1px solid #F97316"
                        : "1px solid #D4B896",
                  }}
                >
                  {label}
                  <span
                    className="rounded-full px-1.5 py-0.5 text-xs"
                    style={{
                      backgroundColor:
                        activeTab === id ? "#FFFFFF33" : "#F0E6D3",
                      color: activeTab === id ? "#FFFDF7" : "#9C7B5A",
                    }}
                  >
                    {count}
                  </span>
                </Link>
              ))}
            </div>

            {totalAll === 0 ? (
              <div
                className="rounded-2xl py-24 text-center"
                style={{
                  backgroundColor: "#FAF5EB",
                  border: "1px solid #E8D5B0",
                }}
              >
                <Leaf
                  className="mx-auto mb-4 h-12 w-12"
                  style={{ color: "#D4B896" }}
                  strokeWidth={1.25}
                />
                <h3
                  className="mb-2 text-xl font-semibold"
                  style={{ fontFamily: "Georgia, serif", color: "#1A0F00" }}
                >
                  Nothing matches &ldquo;{q}&rdquo; — yet.
                </h3>
                <p className="mb-4 text-sm" style={{ color: "#6B5744" }}>
                  Try a broader term, or add what&apos;s missing.
                </p>
                <Link
                  href="/explore"
                  className="rounded-full px-6 py-2.5 text-sm font-semibold"
                  style={{ backgroundColor: "#F97316", color: "#FFFDF7" }}
                >
                  Browse all stories
                </Link>
              </div>
            ) : (
              <div className="space-y-10">
                {/* Stories */}
                {(activeTab === "all" || activeTab === "stories") &&
                  stories.length > 0 && (
                    <section>
                      {activeTab === "all" && (
                        <h2
                          className="mb-4 flex items-center gap-2 text-xl font-semibold"
                          style={{
                            fontFamily: "Georgia, serif",
                            color: "#1A0F00",
                          }}
                        >
                          <ScrollText
                            className="h-5 w-5"
                            style={{ color: "#EA580C" }}
                            strokeWidth={1.75}
                          />{" "}
                          Stories{" "}
                          <span
                            className="text-sm font-normal"
                            style={{ color: "#9C7B5A" }}
                          >
                            ({stories.length})
                          </span>
                        </h2>
                      )}
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {(activeTab === "all"
                          ? stories.slice(0, 6)
                          : stories
                        ).map((story: any) => (
                          <StoryCard
                            key={story.id}
                            {...story}
                            town_name={story.towns?.name}
                          />
                        ))}
                      </div>
                      {activeTab === "all" && stories.length > 6 && (
                        <div className="mt-4 text-center">
                          <Link
                            href={buildUrl("stories")}
                            className="text-sm font-medium hover:underline"
                            style={{ color: "#EA580C" }}
                          >
                            <span className="inline-flex items-center gap-1">
                              View all {stories.length} stories{" "}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </Link>
                        </div>
                      )}
                    </section>
                  )}

                {/* Towns */}
                {(activeTab === "all" || activeTab === "towns") &&
                  towns.length > 0 && (
                    <section>
                      {activeTab === "all" && (
                        <h2
                          className="mb-4 flex items-center gap-2 text-xl font-semibold"
                          style={{
                            fontFamily: "Georgia, serif",
                            color: "#1A0F00",
                          }}
                        >
                          <Landmark
                            className="h-5 w-5"
                            style={{ color: "#0F766E" }}
                            strokeWidth={1.75}
                          />{" "}
                          Towns{" "}
                          <span
                            className="text-sm font-normal"
                            style={{ color: "#9C7B5A" }}
                          >
                            ({towns.length})
                          </span>
                        </h2>
                      )}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {(activeTab === "all" ? towns.slice(0, 4) : towns).map(
                          (town: any) => (
                            <Link
                              key={town.id}
                              href={`/towns/${town.id}`}
                              className="flex items-start gap-4 rounded-xl p-4 transition-all hover:border-saffron-400"
                              style={{
                                backgroundColor: "#FFFDF7",
                                border: "1px solid #E8D5B0",
                              }}
                            >
                              <div
                                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                                style={{ backgroundColor: "#F97316" + "1A" }}
                              >
                                <Landmark
                                  className="h-6 w-6"
                                  style={{ color: "#EA580C" }}
                                  strokeWidth={1.5}
                                />
                              </div>
                              <div className="min-w-0">
                                <h3
                                  className="text-sm font-semibold"
                                  style={{ color: "#1A0F00" }}
                                >
                                  {highlightText(town.name, q)}
                                </h3>
                                {town.state && (
                                  <p
                                    className="mt-0.5 text-xs"
                                    style={{ color: "#9C7B5A" }}
                                  >
                                    {town.state}
                                  </p>
                                )}
                                {town.description && (
                                  <p
                                    className="mt-1 line-clamp-2 text-xs"
                                    style={{ color: "#6B5744" }}
                                  >
                                    {highlightText(town.description, q)}
                                  </p>
                                )}
                              </div>
                            </Link>
                          )
                        )}
                      </div>
                    </section>
                  )}

                {/* Tours */}
                {(activeTab === "all" || activeTab === "tours") &&
                  tours.length > 0 && (
                    <section>
                      {activeTab === "all" && (
                        <h2
                          className="mb-4 flex items-center gap-2 text-xl font-semibold"
                          style={{
                            fontFamily: "Georgia, serif",
                            color: "#1A0F00",
                          }}
                        >
                          <Map
                            className="h-5 w-5"
                            style={{ color: "#DAA520" }}
                            strokeWidth={1.75}
                          />{" "}
                          Tours{" "}
                          <span
                            className="text-sm font-normal"
                            style={{ color: "#9C7B5A" }}
                          >
                            ({tours.length})
                          </span>
                        </h2>
                      )}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {(activeTab === "all" ? tours.slice(0, 4) : tours).map(
                          (tour: any) => (
                            <Link
                              key={tour.id}
                              href={`/tours/${tour.id}`}
                              className="flex items-start gap-4 rounded-xl p-4 transition-all hover:border-saffron-400"
                              style={{
                                backgroundColor: "#FFFDF7",
                                border: "1px solid #E8D5B0",
                              }}
                            >
                              <div
                                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                                style={{ backgroundColor: "#DAA520" + "1A" }}
                              >
                                <Map
                                  className="h-6 w-6"
                                  style={{ color: "#DAA520" }}
                                  strokeWidth={1.5}
                                />
                              </div>
                              <div className="min-w-0">
                                <h3
                                  className="text-sm font-semibold"
                                  style={{ color: "#1A0F00" }}
                                >
                                  {highlightText(tour.title ?? tour.name, q)}
                                </h3>
                                {tour.description && (
                                  <p
                                    className="mt-1 line-clamp-2 text-xs"
                                    style={{ color: "#6B5744" }}
                                  >
                                    {highlightText(tour.description, q)}
                                  </p>
                                )}
                              </div>
                            </Link>
                          )
                        )}
                      </div>
                    </section>
                  )}

                {/* Elders */}
                {(activeTab === "all" || activeTab === "elders") &&
                  elders.length > 0 && (
                    <section>
                      {activeTab === "all" && (
                        <h2
                          className="mb-4 flex items-center gap-2 text-xl font-semibold"
                          style={{
                            fontFamily: "Georgia, serif",
                            color: "#1A0F00",
                          }}
                        >
                          <span
                            className="inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: "#880E4F" + "22",
                              color: "#880E4F",
                            }}
                          >
                            E
                          </span>{" "}
                          Elders{" "}
                          <span
                            className="text-sm font-normal"
                            style={{ color: "#9C7B5A" }}
                          >
                            ({elders.length})
                          </span>
                        </h2>
                      )}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {(activeTab === "all"
                          ? elders.slice(0, 4)
                          : elders
                        ).map((elder: any) => (
                          <Link
                            key={elder.id}
                            href={`/elders/${elder.id}`}
                            className="flex items-start gap-4 rounded-xl p-4 transition-all hover:border-saffron-400"
                            style={{
                              backgroundColor: "#FFFDF7",
                              border: "1px solid #E8D5B0",
                            }}
                          >
                            <div
                              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-lg font-bold"
                              style={{
                                backgroundColor: "#880E4F" + "22",
                                color: "#880E4F",
                              }}
                            >
                              {(elder.display_name ??
                                elder.name ??
                                "E")[0]?.toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <h3
                                className="text-sm font-semibold"
                                style={{ color: "#1A0F00" }}
                              >
                                {highlightText(
                                  elder.display_name ?? elder.name,
                                  q
                                )}
                              </h3>
                              {elder.expertise && (
                                <p
                                  className="mt-0.5 text-xs"
                                  style={{ color: "#9C7B5A" }}
                                >
                                  {elder.expertise}
                                </p>
                              )}
                              {elder.bio && (
                                <p
                                  className="mt-1 line-clamp-2 text-xs"
                                  style={{ color: "#6B5744" }}
                                >
                                  {highlightText(elder.bio, q)}
                                </p>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </section>
                  )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
