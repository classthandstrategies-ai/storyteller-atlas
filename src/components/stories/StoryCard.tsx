import Link from "next/link";
import Image from "next/image";
import { eraMeta, categoryMeta, type Era, type Category } from "@/lib/theme";
import { categoryIcon, storyTypeIcon } from "@/lib/icons";
import { MapPin, Eye, ScrollText } from "lucide-react";

export interface StoryCardProps {
  id: string;
  title: string;
  slug: string;
  summary?: string | null;
  category?: string | null;
  story_type?: string | null;
  era?: string | null;
  header_image_url?: string | null;
  created_at?: string | null;
  view_count?: number | null;
  location_name?: string | null;
  town_name?: string | null;
  author_name?: string | null;
}

function formatDate(dateStr?: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function StoryCard({
  title,
  slug,
  summary,
  category,
  story_type,
  era,
  header_image_url,
  created_at,
  view_count,
  location_name,
  town_name,
}: StoryCardProps) {
  const eraMd = era ? eraMeta[era as Era] : null;
  const catMd = category ? categoryMeta[category as Category] : null;
  const eraColor = eraMd?.color ?? "#5C4A32";
  const eraBg = eraMd?.bg ?? "#EDE7DA";
  const eraLabel = eraMd?.label ?? era ?? "";
  const catLabel = catMd?.label ?? category ?? "";
  const isLegend = story_type === "legend";
  const Icon = category
    ? (categoryIcon[category as Category] ?? ScrollText)
    : ScrollText;
  const TypeIcon =
    storyTypeIcon[story_type as keyof typeof storyTypeIcon] ?? ScrollText;

  return (
    <Link
      href={`/stories/${slug}`}
      className="card-engraved group block overflow-hidden rounded-xl bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      {/* Image / era placeholder */}
      <div className="relative h-44 w-full overflow-hidden">
        {header_image_url ? (
          <Image
            src={header_image_url}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ background: eraBg }}
          >
            <Icon
              className="h-14 w-14"
              style={{ color: eraColor, opacity: 0.35 }}
              strokeWidth={1.25}
            />
          </div>
        )}
        {eraLabel && (
          <span
            className="absolute left-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white"
            style={{ backgroundColor: `${eraColor}e6` }}
          >
            {eraLabel}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-ink-400">
          <span className="flex items-center gap-1">
            <TypeIcon className="h-3 w-3" strokeWidth={2} />
            {isLegend ? "Legend" : "Documented"}
          </span>
          {catLabel && (
            <>
              <span className="text-ink-300">·</span>
              <span>{catLabel}</span>
            </>
          )}
        </div>
        <h3 className="line-clamp-2 font-serif text-lg leading-snug text-ink-900 transition-colors group-hover:text-teal-700">
          {title}
        </h3>
        {summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">
            {summary}
          </p>
        )}

        <div className="mt-4 flex items-center gap-2 border-t border-ink-200/70 pt-3 text-xs text-ink-400">
          {(location_name || town_name) && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {location_name ?? town_name}
            </span>
          )}
          <span className="ml-auto flex items-center gap-2">
            {typeof view_count === "number" && (
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" /> {view_count.toLocaleString()}
              </span>
            )}
            {created_at && <span>{formatDate(created_at)}</span>}
          </span>
        </div>
      </div>
    </Link>
  );
}
