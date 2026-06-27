// @ts-nocheck
import { notFound } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  eraMeta,
  categoryMeta,
  storyTypeMeta,
  type Category,
} from "@/lib/theme";
import { categoryIcon, storyTypeIcon } from "@/lib/icons";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import StoryCard from "@/components/stories/StoryCard";
import StoryReactions from "./StoryReactions";
import ProvenancePanel from "@/components/stories/ProvenancePanel";
import ConnectionCard from "@/components/stories/ConnectionCard";
import { incrementViewCount } from "@/server/actions/stories";
import { getConnectedStories } from "@/server/actions/connections";
import { getCorroborations } from "@/server/actions/corroboration";
import {
  MapPin,
  User,
  Calendar,
  BadgeCheck,
  Eye,
  MessageCircle,
  ArrowLeft,
  Landmark,
  ScrollText,
  Feather,
  Tag,
  BookMarked,
} from "lucide-react";

interface PageProps {
  params: { slug: string };
}

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps) {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("stories")
    .select("title, summary")
    .eq("slug", params.slug)
    .single();
  return {
    title: data?.title ?? "Story | Storyteller Atlas",
    description: data?.summary ?? undefined,
  };
}

export default async function StoryDetailPage({ params }: PageProps) {
  const supabase = await createServerSupabase();

  const { data: story, error } = await supabase
    .from("stories")
    .select(
      `
      *,
      profiles:author_id ( id, display_name, avatar_url ),
      towns ( id, name, state ),
      story_tags ( tag ),
      story_reactions ( id, reaction_type ),
      story_verifications ( id, vote )
    `
    )
    .eq("slug", params.slug)
    .single();

  if (error || !story) notFound();

  // Increment view count (fire-and-forget)
  incrementViewCount(story.id).catch(() => {});

  const eraMd = story.era ? eraMeta?.[story.era] : null;
  const catMd = story.category ? categoryMeta?.[story.category] : null;
  const typeMd = story.story_type ? storyTypeMeta?.[story.story_type] : null;

  const eraColor = eraMd?.color ?? "#5C4A32";
  const eraBg = eraMd?.bg ?? "#EDE7DA";
  const eraLabel = eraMd?.label ?? story.era ?? "";
  const catLabel = catMd?.label ?? story.category ?? "";
  const typeLabel = typeMd?.label ?? story.story_type ?? "";
  const isLegend = story.story_type === "legend";

  const CatIcon = story.category
    ? (categoryIcon[story.category as Category] ?? ScrollText)
    : ScrollText;
  const TypeIcon =
    storyTypeIcon[story.story_type as keyof typeof storyTypeIcon] ?? ScrollText;

  const author = story.profiles as {
    id: string;
    display_name: string;
    avatar_url?: string;
  } | null;
  const town = story.towns as {
    id: string;
    name: string;
    state: string;
  } | null;
  const tags: string[] =
    (story.story_tags as { tag: string }[])?.map((t) => t.tag) ?? [];
  const reactionCount = (story.story_reactions as unknown[])?.length ?? 0;
  const verificationCount =
    (story.story_verifications as unknown[])?.length ?? 0;

  // Truth Ledger signals
  const verifications =
    (story.story_verifications as { vote?: string }[]) ?? [];
  const confirms = verifications.filter((v) => v.vote === "confirm").length;
  const disputes = verifications.filter((v) => v.vote === "dispute").length;
  const sources: { title?: string; url?: string; type?: string }[] =
    Array.isArray(story.sources) ? story.sources : [];

  // Reaction aggregation
  const reactionMap: Record<string, number> = {};
  for (const r of (story.story_reactions as { reaction_type: string }[]) ??
    []) {
    reactionMap[r.reaction_type] = (reactionMap[r.reaction_type] ?? 0) + 1;
  }

  // More stories from same town
  let relatedStories: any[] = [];
  if (town) {
    const { data: rel } = await supabase
      .from("stories")
      .select(
        "id, title, slug, summary, category, story_type, era, header_image_url, created_at, view_count"
      )
      .eq("town_id", town.id)
      .neq("id", story.id)
      .order("view_count", { ascending: false })
      .limit(4);
    relatedStories = rel ?? [];
  }

  // Connected across the Atlas — cross-town threads (dynasty / tag / theme)
  // + auto-corroboration — independent documented+sourced accounts (feeds confidence)
  const [connections, corroborations] = await Promise.all([
    getConnectedStories(story.id, {
      townId: story.town_id,
      era: story.era,
      category: story.category,
      limit: 6,
    }),
    getCorroborations(story.id, {
      townId: story.town_id,
      era: story.era,
      category: story.category,
      limit: 4,
    }),
  ]);

  return (
    <div className="min-h-screen bg-background">
      {/* ══ HERO ════════════════════════════════════════════ */}
      <div className="relative overflow-hidden border-b border-ink-200">
        {/* Soft era/legend tint that fades to transparent over the themed page
            background — stays readable in dark themes (unlike a fixed-light wash). */}
        <div
          className="absolute inset-0 opacity-70"
          style={{
            background: `linear-gradient(135deg, ${isLegend ? "#EDE9FE" : eraBg} 0%, transparent 70%)`,
          }}
        />
        <div className="relative z-10 mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
          <Link
            href="/explore"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-teal-700"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />{" "}
            Explore
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {eraLabel && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
                style={{ backgroundColor: eraColor }}
              >
                {eraLabel}
              </span>
            )}
            {catLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-maroon-200 bg-maroon-50/60 px-3 py-1 text-xs font-semibold text-maroon-600">
                <CatIcon className="h-3.5 w-3.5" strokeWidth={2} /> {catLabel}
              </span>
            )}
            {typeLabel && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  isLegend
                    ? "border-maroon-200 bg-maroon-50/60 text-maroon-600"
                    : "border-teal-200 bg-teal-50/70 text-teal-700"
                }`}
              >
                <TypeIcon className="h-3.5 w-3.5" strokeWidth={2} /> {typeLabel}
              </span>
            )}
          </div>

          <h1 className="mt-5 font-serif text-4xl leading-[1.08] text-ink-900 md:text-5xl">
            {story.title}
          </h1>

          {story.summary && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-600">
              {story.summary}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
            {town && (
              <Link
                href={`/towns/${town.id}`}
                className="flex items-center gap-1.5 transition-colors hover:text-teal-700"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} /> {town.name}
                {town.state ? `, ${town.state}` : ""}
              </Link>
            )}
            {author && (
              <Link
                href={`/profile/${author.id}`}
                className="flex items-center gap-1.5 transition-colors hover:text-teal-700"
              >
                <User className="h-4 w-4" strokeWidth={1.75} />{" "}
                {author.display_name}
              </Link>
            )}
            {story.created_at && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" strokeWidth={1.75} />
                {new Date(story.created_at).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            )}
            {verificationCount > 0 && (
              <span className="flex items-center gap-1.5 font-medium text-teal-700">
                <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />{" "}
                {verificationCount} verification
                {verificationCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:flex-row">
        {/* Article */}
        <article className="min-w-0 flex-1">
          <div
            className={`card-engraved rounded-2xl p-6 md:p-10 ${isLegend ? "legend-bg" : "parchment"}`}
          >
            <div
              className={`mb-6 flex items-center gap-2.5 border-b pb-4 ${
                isLegend ? "border-maroon-200" : "border-ink-300/60"
              }`}
            >
              {isLegend ? (
                <Feather
                  className="h-5 w-5 text-maroon-500"
                  strokeWidth={1.75}
                />
              ) : (
                <ScrollText
                  className="h-5 w-5 text-teal-700"
                  strokeWidth={1.75}
                />
              )}
              <span
                className={`text-sm font-medium ${isLegend ? "text-maroon-600" : "text-teal-700"}`}
              >
                {isLegend
                  ? "This is a living legend — a story as the community remembers it, not a documented record."
                  : "A documented account, backed by the sources cited below."}
              </span>
            </div>
            <div className="prose prose-stone max-w-none font-serif leading-[1.85] text-ink-800 prose-headings:font-serif prose-headings:text-ink-900 prose-a:text-teal-700">
              <ReactMarkdown>{story.content ?? ""}</ReactMarkdown>
            </div>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Tag className="h-4 w-4 text-ink-400" strokeWidth={1.75} />
              {tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?tag=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-saffron-200 bg-saffron-50 px-3 py-1 text-xs font-medium text-saffron-700 transition-colors hover:border-saffron-400 hover:bg-saffron-100"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          {/* Sources & citations — Truth Ledger */}
          {sources.length > 0 && (
            <div className="card-engraved mt-6 rounded-2xl bg-card p-6">
              <div className="flex items-center gap-2 border-b border-ink-200 pb-3">
                <BookMarked
                  className="h-4 w-4 text-teal-700"
                  strokeWidth={1.75}
                />
                <h2 className="font-serif text-lg text-ink-900">
                  {isLegend
                    ? "Attribution & retellings"
                    : "Sources & citations"}
                </h2>
                <span className="ml-auto font-mono text-xs text-ink-400">
                  {sources.length}
                </span>
              </div>
              <ol className="mt-4 space-y-3">
                {sources.map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 shrink-0 font-mono text-xs text-ink-300">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      {s.url ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-words font-medium text-teal-700 underline-offset-2 hover:underline"
                        >
                          {s.title ?? s.url}
                        </a>
                      ) : (
                        <span className="font-medium text-ink-800">
                          {s.title}
                        </span>
                      )}
                      {s.type && (
                        <span className="ml-2 inline-block rounded-full border border-ink-200 px-2 py-0.5 align-middle text-[10px] uppercase tracking-wide text-ink-400">
                          {s.type}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </article>

        {/* Sidebar */}
        <aside className="flex-shrink-0 space-y-6 lg:w-72 xl:w-80">
          {/* Provenance — Truth Ledger */}
          <ProvenancePanel
            input={{
              storyType: story.story_type,
              sourceCount: sources.length,
              confirms,
              disputes,
              isFeatured: !!story.is_featured,
              corroborations: corroborations.length,
            }}
            corroborations={corroborations}
          />

          {/* Reactions */}
          <StoryReactions storyId={story.id} initialReactions={reactionMap} />

          {/* Author card */}
          {author && (
            <div className="card-engraved rounded-xl bg-card p-5">
              <div className="eyebrow text-saffron-600">Narrated by</div>
              <Link
                href={`/profile/${author.id}`}
                className="mt-3 flex items-center gap-3 transition-opacity hover:opacity-80"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 font-serif text-lg font-semibold text-teal-700">
                  {author.display_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-medium text-ink-900">
                    {author.display_name}
                  </div>
                  <div className="text-xs text-ink-400">
                    Heritage Contributor
                  </div>
                </div>
              </Link>
            </div>
          )}

          {/* Era badge */}
          {eraLabel && (
            <div className="card-engraved rounded-xl bg-card p-5">
              <div className="eyebrow text-saffron-600">Historical Era</div>
              <div className="mt-3 flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: eraBg }}
                >
                  <CatIcon
                    className="h-5 w-5"
                    style={{ color: eraColor }}
                    strokeWidth={1.5}
                  />
                </span>
                <div>
                  <div className="font-serif text-base text-ink-900">
                    {eraLabel}
                  </div>
                  {eraMd?.period && (
                    <div className="font-mono text-[11px] tracking-wide text-ink-400">
                      {eraMd.period}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Location */}
          {town && (
            <div className="card-engraved rounded-xl bg-card p-5">
              <div className="eyebrow text-saffron-600">Location</div>
              <Link
                href={`/towns/${town.id}`}
                className="mt-3 flex items-center gap-3 transition-opacity hover:opacity-80"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50">
                  <Landmark
                    className="h-5 w-5 text-teal-700"
                    strokeWidth={1.5}
                  />
                </span>
                <div>
                  <div className="text-sm font-medium text-ink-900">
                    {town.name}
                  </div>
                  {town.state && (
                    <div className="text-xs text-ink-400">{town.state}</div>
                  )}
                </div>
              </Link>
            </div>
          )}

          {/* Stats */}
          <div className="card-engraved rounded-xl bg-card p-5">
            <div className="eyebrow text-saffron-600">Story Stats</div>
            <div className="mt-3 space-y-2.5 text-sm text-ink-500">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Eye className="h-4 w-4" strokeWidth={1.75} /> Views
                </span>
                <span className="font-medium text-ink-800">
                  {story.view_count?.toLocaleString() ?? 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" strokeWidth={1.75} />{" "}
                  Reactions
                </span>
                <span className="font-medium text-ink-800">
                  {reactionCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4" strokeWidth={1.75} /> Verified
                  by
                </span>
                <span className="font-medium text-ink-800">
                  {verificationCount} member{verificationCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* More from this town */}
      {relatedStories.length > 0 && town && (
        <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="eyebrow rule-gold text-saffron-600">More to read</div>
          <h2 className="mt-3 font-serif text-3xl text-ink-900">
            More from {town.name}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedStories.map((s) => (
              <StoryCard key={s.id} {...s} town_name={town.name} />
            ))}
          </div>
        </div>
      )}

      {/* Connected across the Atlas — cross-town threads */}
      {connections.length > 0 && (
        <div className="border-t border-ink-200 bg-ink-100/50">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="eyebrow rule-gold text-saffron-600">
              Threads across the map
            </div>
            <h2 className="mt-3 font-serif text-3xl text-ink-900">
              Connected across the Atlas
            </h2>
            <p className="mt-2 max-w-2xl text-ink-500">
              Stories from other towns that share this one&apos;s history — a
              dynasty, a theme, an age. Follow a thread and watch the map
              connect.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {connections.map((c) => (
                <ConnectionCard key={c.id} c={c} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
