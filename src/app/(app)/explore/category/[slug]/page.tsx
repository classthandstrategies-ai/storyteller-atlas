import { createServerSupabase } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Landmark,
  Sparkles,
  Flame,
  Crown,
  Building2,
  Palette,
  Leaf,
  Users,
  Soup,
  Flag,
  MapPin,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const meta = categoryMeta[params.slug];
  return {
    title: meta
      ? `${meta.label} – Storyteller Atlas`
      : "Category – Storyteller Atlas",
  };
}

const categoryMeta: Record<
  string,
  { label: string; Icon: LucideIcon; color: string; desc: string }
> = {
  temples: {
    label: "Temples & Shrines",
    Icon: Landmark,
    color: "#EA580C",
    desc: "Sacred places of worship and spiritual heritage",
  },
  legends: {
    label: "Legends & Myths",
    Icon: Sparkles,
    color: "#880E4F",
    desc: "Folklore, myths, and legendary tales passed through generations",
  },
  festivals: {
    label: "Festivals & Rituals",
    Icon: Flame,
    color: "#DAA520",
    desc: "Celebrations, ceremonies, and cultural rituals",
  },
  rulers: {
    label: "Rulers & Dynasties",
    Icon: Crown,
    color: "#7B2D8B",
    desc: "Kings, queens, and the dynasties that shaped history",
  },
  architecture: {
    label: "Architecture & Monuments",
    Icon: Building2,
    color: "#2D6A4F",
    desc: "Historical structures, forts, and architectural marvels",
  },
  arts: {
    label: "Arts & Crafts",
    Icon: Palette,
    color: "#E63946",
    desc: "Traditional art forms, crafts, and artisans",
  },
  nature: {
    label: "Nature & Sacred Sites",
    Icon: Leaf,
    color: "#2D6A4F",
    desc: "Rivers, mountains, forests, and sacred natural sites",
  },
  elders: {
    label: "Elder Voices",
    Icon: Users,
    color: "#B45309",
    desc: "Wisdom and memories from village elders",
  },
  cuisine: {
    label: "Food & Traditions",
    Icon: Soup,
    color: "#D97706",
    desc: "Traditional recipes, food customs, and culinary heritage",
  },
  independence: {
    label: "Freedom & Independence",
    Icon: Flag,
    color: "#1D4ED8",
    desc: "Stories from India's independence movement",
  },
};

interface Story {
  id: string;
  title: string;
  era: string | null;
  towns: { name: string } | null;
  created_at: string;
  category: string | null;
}

interface PageProps {
  params: { slug: string };
  searchParams: { era?: string };
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps) {
  const meta = categoryMeta[params.slug];
  if (!meta) notFound();
  const MetaIcon = meta.Icon;

  const supabase = await createServerSupabase();

  const query = supabase
    .from("stories")
    .select("id, title, era, created_at, category, towns(name)")
    .eq("status", "approved")
    .eq("category", params.slug)
    .order("created_at", { ascending: false });

  const { data: stories } = await query;
  const allStories: Story[] = (stories ?? []) as any;

  // Get unique eras for filtering
  const eras = Array.from(
    new Set(allStories.map((s) => s.era).filter(Boolean))
  ) as string[];

  const activeEra = searchParams.era ?? "";
  const filtered = activeEra
    ? allStories.filter((s) => s.era === activeEra)
    : allStories;

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Category Header */}
      <div
        className="px-6 py-14"
        style={{
          background: `linear-gradient(135deg, ${meta.color}22 0%, #FFFDF7 80%)`,
        }}
      >
        <div className="mx-auto max-w-5xl">
          <Link
            href="/explore"
            className="group mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-teal-700"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />{" "}
            Explore
          </Link>
          <div className="flex items-center gap-4">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: meta.color + "1A" }}
            >
              <MetaIcon
                className="h-8 w-8"
                style={{ color: meta.color }}
                strokeWidth={1.5}
              />
            </span>
            <div>
              <h1 className="font-serif text-4xl" style={{ color: meta.color }}>
                {meta.label}
              </h1>
              <p className="mt-1 text-ink-500">{meta.desc}</p>
            </div>
          </div>
          <div
            className="mt-4 inline-block rounded-full px-4 py-1.5 text-sm font-medium text-white"
            style={{ backgroundColor: meta.color }}
          >
            {filtered.length} {filtered.length === 1 ? "story" : "stories"}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Era filters */}
        {eras.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <Link
              href={`/explore/category/${params.slug}`}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                !activeEra
                  ? "border-transparent text-white"
                  : "border-teal-300 text-ink-900 hover:bg-teal-50"
              )}
              style={!activeEra ? { backgroundColor: meta.color } : {}}
            >
              All Eras
            </Link>
            {eras.map((era) => (
              <Link
                key={era}
                href={`/explore/category/${params.slug}?era=${encodeURIComponent(era)}`}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  activeEra === era
                    ? "border-transparent text-white"
                    : "border-teal-300 text-ink-900 hover:bg-teal-50"
                )}
                style={activeEra === era ? { backgroundColor: meta.color } : {}}
              >
                {era}
              </Link>
            ))}
          </div>
        )}

        {/* Stories Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <span
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: meta.color + "1A" }}
            >
              <MetaIcon
                className="h-7 w-7"
                style={{ color: meta.color }}
                strokeWidth={1.5}
              />
            </span>
            <p className="text-xl text-ink-600">
              No stories in this category yet
            </p>
            <Link
              href="/contribute"
              className="mt-4 inline-block rounded-full px-5 py-2 text-sm font-medium text-white"
              style={{ backgroundColor: meta.color }}
            >
              Contribute a Story
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((story) => (
              <Link
                key={story.id}
                href={`/stories/${story.id}`}
                className="card-engraved group block rounded-xl bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div
                  className="mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                  style={{ backgroundColor: meta.color }}
                >
                  <MetaIcon className="h-3 w-3" strokeWidth={2} /> {meta.label}
                </div>
                <h3 className="line-clamp-2 font-serif text-lg leading-snug text-ink-900 transition-colors group-hover:text-teal-700">
                  {story.title}
                </h3>
                <div className="mt-3 flex items-center gap-2 text-xs text-ink-400">
                  {story.towns?.name && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {story.towns.name}
                    </span>
                  )}
                  {story.era && (
                    <span className="text-ink-300">· {story.era}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
