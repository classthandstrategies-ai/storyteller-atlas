import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { eraMeta, type Era, type Category } from "@/lib/theme";
import { categoryIcon, storyTypeIcon } from "@/lib/icons";
import { formatDate, truncate } from "@/lib/utils";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  BookOpen,
  Mic,
  Route,
  Landmark,
  ScrollText,
  Feather,
  Compass,
} from "lucide-react";

// ── Data fetchers ─────────────────────────────────────────────

async function getStats() {
  const supabase = await createServerSupabase();
  const [stories, towns, tours, elders] = await Promise.all([
    (supabase as any)
      .from("stories")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    (supabase as any)
      .from("towns")
      .select("id", { count: "exact", head: true }),
    (supabase as any)
      .from("walking_tours")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    (supabase as any)
      .from("elders")
      .select("id", { count: "exact", head: true }),
  ]);
  return {
    stories: stories.count ?? 0,
    towns: towns.count ?? 0,
    tours: tours.count ?? 0,
    elders: elders.count ?? 0,
  };
}

async function getFeaturedStories() {
  const supabase = await createServerSupabase();
  const { data } = await (supabase as any)
    .from("stories")
    .select(
      "id,title,slug,summary,category,story_type,era,header_image_url,created_at,view_count,location_name,towns(name),profiles:author_id(display_name)"
    )
    .eq("is_featured", true)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(4);
  return data ?? [];
}

async function getRecentStories() {
  const supabase = await createServerSupabase();
  const { data } = await (supabase as any)
    .from("stories")
    .select(
      "id,title,slug,summary,category,story_type,era,header_image_url,created_at,location_name,towns(name),profiles:author_id(display_name)"
    )
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(6);
  return data ?? [];
}

async function getTopTowns() {
  const supabase = await createServerSupabase();
  const { data } = await (supabase as any)
    .from("towns")
    .select(
      "id,name,name_historical,header_image_url,summary,significance_tags,states(name)"
    )
    .order("created_at", { ascending: false })
    .limit(6);
  return data ?? [];
}

// ── Sub-components ────────────────────────────────────────────

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="font-serif text-3xl tabular-nums text-white lg:text-4xl">
        {value.toLocaleString("en-IN")}
      </div>
      <div className="eyebrow mt-1.5 text-white/45">{label}</div>
    </div>
  );
}

function StoryCard({ story }: { story: any }) {
  const era = eraMeta[story.era as Era] ?? eraMeta.timeless;
  const Icon = categoryIcon[story.category as Category] ?? ScrollText;
  const TypeIcon =
    storyTypeIcon[story.story_type as keyof typeof storyTypeIcon] ?? ScrollText;
  const isLegend = story.story_type === "legend";

  return (
    <Link
      href={`/stories/${story.slug}`}
      className="card-engraved group block overflow-hidden rounded-xl bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      {story.header_image_url ? (
        <div className="relative h-44 overflow-hidden">
          <img
            src={story.header_image_url}
            alt={story.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/55 to-transparent" />
        </div>
      ) : (
        <div
          className="relative flex h-44 items-center justify-center overflow-hidden"
          style={{ background: era.bg }}
        >
          <Icon
            className="h-14 w-14"
            style={{ color: era.color, opacity: 0.35 }}
            strokeWidth={1.25}
          />
          <span
            className="absolute left-4 top-4 h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: era.color }}
          />
        </div>
      )}
      <div className="p-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="eyebrow" style={{ color: era.color }}>
            {era.label}
          </span>
          <span className="text-ink-300">·</span>
          <span className="flex items-center gap-1 text-[11px] font-medium text-ink-400">
            <TypeIcon className="h-3 w-3" strokeWidth={2} />
            {isLegend ? "Legend" : "Documented"}
          </span>
        </div>
        <h3 className="line-clamp-2 font-serif text-lg leading-snug text-ink-900 transition-colors group-hover:text-teal-700">
          {story.title}
        </h3>
        {story.summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">
            {truncate(story.summary, 100)}
          </p>
        )}
        <div className="mt-4 flex items-center gap-2 border-t border-ink-200/70 pt-3 text-xs text-ink-400">
          {story.towns?.name && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {story.towns.name}
            </span>
          )}
          <span className="ml-auto">{formatDate(story.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}

function TownCard({ town }: { town: any }) {
  return (
    <Link
      href={`/towns/${town.id}`}
      className="card-engraved group flex items-center gap-4 rounded-xl bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-teal-50">
        {town.header_image_url ? (
          <img
            src={town.header_image_url}
            alt={town.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <Landmark className="h-6 w-6 text-teal-600" strokeWidth={1.5} />
        )}
      </div>
      <div className="min-w-0">
        <div className="truncate font-serif text-lg text-ink-900 transition-colors group-hover:text-teal-700">
          {town.name}
        </div>
        {town.name_historical && (
          <div className="truncate text-xs italic text-ink-400">
            formerly {town.name_historical}
          </div>
        )}
        {town.states?.name && (
          <div className="mt-0.5 text-xs text-ink-500">{town.states.name}</div>
        )}
      </div>
      <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-ink-300 transition-colors group-hover:text-teal-600" />
    </Link>
  );
}

function SectionHead({
  eyebrow,
  title,
  sub,
  href,
  cta,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="mb-10 flex items-end justify-between gap-6">
      <div>
        <div className="eyebrow rule-gold text-saffron-600">{eyebrow}</div>
        <h2 className="mt-3 font-serif text-3xl text-ink-900 lg:text-4xl">
          {title}
        </h2>
        {sub && <p className="mt-2 text-ink-500">{sub}</p>}
      </div>
      {href && cta && (
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 sm:flex"
        >
          {cta}{" "}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────

export default async function HomePage() {
  const [stats, featured, recent, towns] = await Promise.all([
    getStats(),
    getFeaturedStories(),
    getRecentStories(),
    getTopTowns(),
  ]);
  const heroStory = featured[0];
  const HeroIcon = heroStory
    ? (categoryIcon[heroStory.category as Category] ?? ScrollText)
    : ScrollText;

  return (
    <div className="bg-background">
      {/* ══ HERO ════════════════════════════════════════════ */}
      <section className="atlas-hero relative overflow-hidden">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left */}
            <div className="animate-fade-in">
              <div className="eyebrow inline-flex items-center gap-2.5 text-gold-300">
                <span className="h-px w-6 bg-gold-400/60" />
                The community atlas of Indian heritage
              </div>
              <h1 className="mt-6 font-serif text-5xl leading-[1.02] text-white sm:text-6xl lg:text-7xl">
                A story for
                <br />
                every <span className="text-gold-400">town</span>.
              </h1>
              <p className="mt-6 max-w-lg text-lg font-light leading-relaxed text-white/65">
                India&apos;s history doesn&apos;t live only in textbooks and
                capitals. It lives in the stepwell behind the bus stand, the
                festival only one valley keeps, the grandmother who remembers
                what stood here before the highway. Storyteller Atlas exists to
                catch it — before it fades.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-full bg-saffron-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-saffron-900/20 transition-colors hover:bg-saffron-600"
                >
                  Explore the map <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contribute"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white"
                >
                  <Feather className="h-4 w-4" /> Share a story
                </Link>
              </div>

              <div className="mt-12 grid grid-cols-4 gap-6 border-t border-white/10 pt-9">
                <Stat value={stats.stories} label="Stories" />
                <Stat value={stats.towns} label="Towns" />
                <Stat value={stats.tours} label="Tours" />
                <Stat value={stats.elders} label="Elders" />
              </div>
            </div>

            {/* Right — featured story */}
            <div className="hidden lg:block">
              {heroStory ? (
                <Link
                  href={`/stories/${heroStory.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all hover:border-white/25"
                >
                  <div className="relative h-80 overflow-hidden">
                    {heroStory.header_image_url ? (
                      <img
                        src={heroStory.header_image_url}
                        alt={heroStory.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-teal-800">
                        <HeroIcon
                          className="h-20 w-20 text-gold-400/40"
                          strokeWidth={1}
                        />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/20 to-transparent" />
                    <div className="absolute inset-x-5 bottom-5">
                      <div className="eyebrow mb-2 text-gold-300">Featured</div>
                      <h3 className="line-clamp-2 font-serif text-2xl leading-tight text-white">
                        {heroStory.title}
                      </h3>
                      {heroStory.towns?.name && (
                        <div className="mt-2 flex items-center gap-1 text-sm text-white/70">
                          <MapPin className="h-3.5 w-3.5" />{" "}
                          {heroStory.towns.name}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-12 text-center">
                  <ScrollText
                    className="mx-auto h-12 w-12 text-white/30"
                    strokeWidth={1}
                  />
                  <p className="mt-5 text-white/60">No featured story yet</p>
                  <Link
                    href="/contribute"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-saffron-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-saffron-600"
                  >
                    Contribute the first <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══ ERA STRIP ════════════════════════════════════════ */}
      <section className="border-b border-ink-200 bg-card">
        <div className="scrollbar-hide mx-auto flex max-w-7xl overflow-x-auto px-2 sm:px-6 lg:px-8">
          {(Object.entries(eraMeta) as [Era, (typeof eraMeta)[Era]][]).map(
            ([key, meta]) => (
              <Link
                key={key}
                href={`/explore?era=${key}`}
                className="group shrink-0 border-b-2 border-transparent px-5 py-4 transition-all hover:border-saffron-500"
              >
                <div className="font-serif text-base text-ink-800 transition-colors group-hover:text-teal-700">
                  {meta.label}
                </div>
                <div className="font-mono text-[10px] tracking-wide text-ink-400">
                  {meta.period}
                </div>
              </Link>
            )
          )}
        </div>
      </section>

      {/* ══ HOW IT WORKS ════════════════════════════════════ */}
      <section className="border-b border-ink-200 bg-card py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <div className="eyebrow rule-gold text-saffron-600">
              Start anywhere
            </div>
            <h2 className="mt-3 font-serif text-3xl text-ink-900 lg:text-4xl">
              How the Atlas works
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                n: "01",
                Icon: MapPin,
                title: "Find a place",
                desc: "Search the map for a town you know — or one you've never heard of.",
              },
              {
                n: "02",
                Icon: BookOpen,
                title: "Read its stories",
                desc: "Documented accounts with sources; legends as the community remembers them.",
              },
              {
                n: "03",
                Icon: Feather,
                title: "Add what you carry",
                desc: "A history, a folk tale, an elder's memory, a walking route. It all belongs here.",
              },
            ].map(({ n, Icon, title, desc }) => (
              <div
                key={n}
                className="rounded-2xl border border-ink-200 bg-ink-50 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700/10 text-teal-700">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="font-mono text-xs text-ink-300">{n}</span>
                </div>
                <h3 className="mt-4 font-serif text-lg text-ink-900">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ RECENT STORIES ══════════════════════════════════ */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Latest"
            title="Stories from across India"
            href="/explore"
            cta="See all"
          />
          {recent.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-300 py-20 text-center">
              <BookOpen
                className="mx-auto h-10 w-10 text-ink-300"
                strokeWidth={1.25}
              />
              <p className="mt-5 font-serif text-2xl text-ink-700">
                No stories yet
              </p>
              <p className="mt-1 text-ink-400">
                Be the first to preserve a piece of India&apos;s history.
              </p>
              <Link
                href="/contribute"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-saffron-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-saffron-600"
              >
                Write a story <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ══ TOWNS ═══════════════════════════════════════════ */}
      {towns.length > 0 && (
        <section className="border-y border-ink-200 bg-ink-100/60 py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHead
              eyebrow="Begin with a place"
              title="Towns on the Atlas"
              sub="Every story belongs to a real town, with real coordinates. The archive grows into a map you can walk."
              href="/towns"
              cta="All towns"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {towns.map((t) => (
                <TownCard key={t.id} town={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══ DUAL NARRATIVE ══════════════════════════════════ */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <div className="eyebrow text-saffron-600">Two kinds of truth</div>
            <h2 className="mt-3 font-serif text-3xl text-ink-900 lg:text-4xl">
              History and legend, side by side
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-ink-500">
              Documented history and living legend, each held to its own honest
              standard. Both are kept, and both are marked for exactly what they
              are.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-8">
              <ScrollText className="h-8 w-8 text-teal-700" strokeWidth={1.5} />
              <h3 className="mt-5 font-serif text-xl text-teal-900">
                Documented history
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-teal-800/80">
                Verifiable, sourced history — backed by inscriptions,
                gazetteers, ASI records, or reputable published accounts. If a
                reader could check it, it belongs here.
              </p>
              <Link
                href="/explore?type=documented"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800"
              >
                Explore documented <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="rounded-2xl border border-maroon-200 bg-maroon-50/50 p-8">
              <Feather className="h-8 w-8 text-maroon-500" strokeWidth={1.5} />
              <h3 className="mt-5 font-serif text-xl text-maroon-700">
                Living legend
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-maroon-600/80">
                Folklore, myth, and oral tradition — the stories passed mouth to
                mouth that may never reach a formal record, yet shape how a
                place understands itself.
              </p>
              <Link
                href="/explore?type=legend"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-maroon-600 hover:text-maroon-700"
              >
                Explore legends <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FEATURES ════════════════════════════════════════ */}
      <section className="atlas-hero relative overflow-hidden py-20">
        <div className="atlas-contours absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <div className="eyebrow text-gold-300">The platform</div>
            <h2 className="mt-3 font-serif text-3xl text-white lg:text-4xl">
              One place for all of heritage
            </h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                Icon: Compass,
                title: "Interactive map",
                desc: "Every story pinned to its real place. Filter by era and proximity.",
                href: "/map",
              },
              {
                Icon: Mic,
                title: "Oral histories",
                desc: "Record elders before their memories are lost for good.",
                href: "/elders",
              },
              {
                Icon: Route,
                title: "Walking tours",
                desc: "GPS-guided heritage walks through historical sites.",
                href: "/tours",
              },
              {
                Icon: Landmark,
                title: "Dynasty browser",
                desc: "Trace who ruled each region across three millennia.",
                href: "/explore/dynasties",
              },
            ].map(({ Icon, title, desc, href }) => (
              <Link
                key={title}
                href={href}
                className="group bg-teal-800/40 p-7 transition-colors hover:bg-teal-700/50"
              >
                <Icon className="h-7 w-7 text-gold-400" strokeWidth={1.5} />
                <h3 className="mt-5 font-serif text-lg text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">
                  {desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-gold-300 opacity-0 transition-opacity group-hover:opacity-100">
                  Open <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FINAL CTA ═══════════════════════════════════════ */}
      <section className="py-24 text-center lg:py-32">
        <div className="mx-auto max-w-2xl px-4">
          <div className="eyebrow rule-gold inline-block text-saffron-600">
            Join us
          </div>
          <h2 className="mt-4 font-serif text-4xl leading-tight text-ink-900 lg:text-5xl">
            Your town has a story.
            <br />
            Tell it.
          </h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-ink-500">
            Somewhere, someone is searching for exactly the history you carry.
            Put it on the map.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/contribute"
              className="inline-flex items-center gap-2 rounded-full bg-saffron-500 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-saffron-900/10 transition-colors hover:bg-saffron-600"
            >
              Contribute your first story <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border border-ink-300 px-8 py-3.5 text-sm font-medium text-ink-700 transition-colors hover:border-teal-500 hover:text-teal-700"
            >
              Learn more
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
