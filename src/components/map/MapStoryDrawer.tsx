"use client";

import Link from "next/link";
import { eraMeta } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Feather, ScrollText, MapPin } from "lucide-react";
import type { Story } from "./MapClient";

type Props = {
  story: Story | null;
  onClose: () => void;
};

export default function MapStoryDrawer({ story, onClose }: Props) {
  const isOpen = story !== null;

  return (
    <>
      {/* Backdrop overlay (mobile) */}
      {isOpen && (
        <div
          className="absolute inset-0 z-[900] bg-black/20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <aside
        className={cn(
          "flex h-full w-[300px] shrink-0 flex-col overflow-hidden border-l border-teal-100 bg-white shadow-xl transition-all duration-300 ease-in-out",
          isOpen
            ? "translate-x-0 opacity-100"
            : "w-0 translate-x-full border-l-0 opacity-0"
        )}
        style={{ color: "#1A0F00" }}
        aria-hidden={!isOpen}
      >
        {story && <DrawerContent story={story} onClose={onClose} />}
      </aside>
    </>
  );
}

function DrawerContent({
  story,
  onClose,
}: {
  story: Story;
  onClose: () => void;
}) {
  const meta = (eraMeta as Record<string, { color: string; label: string }>)[
    story.era
  ] ?? {
    color: "#EA580C",
    label: story.era,
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header image or era-colored banner */}
      <div className="relative h-36 shrink-0 overflow-hidden">
        {story.cover_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={story.cover_image_url}
            alt={story.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${meta.color}cc, ${meta.color}44)`,
            }}
          >
            {story.story_type === "legend" ? (
              <Feather className="h-12 w-12 text-white/70" strokeWidth={1.25} />
            ) : (
              <ScrollText
                className="h-12 w-12 text-white/70"
                strokeWidth={1.25}
              />
            )}
          </div>
        )}

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
          >
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>

        {/* Era badge overlaid on image */}
        <span
          className="absolute bottom-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white shadow"
          style={{ backgroundColor: meta.color }}
        >
          {meta.label}
        </span>
      </div>

      {/* Body — scrollable */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {/* Story type badge */}
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
              story.story_type === "legend"
                ? "bg-purple-100 text-purple-700"
                : "bg-teal-100 text-teal-800"
            )}
          >
            {story.story_type === "legend" ? (
              <>
                <Feather className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                Legend
              </>
            ) : (
              <>
                <ScrollText className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                Documented
              </>
            )}
          </span>
          {story.category && (
            <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs capitalize text-teal-700">
              {story.category}
            </span>
          )}
        </div>

        {/* Title */}
        <h2
          className="font-serif text-xl font-bold leading-snug"
          style={{ color: "#1A0F00" }}
        >
          {story.title}
        </h2>

        {/* Location */}
        {story.location_name && (
          <p className="flex items-center gap-1.5 text-sm text-teal-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4 shrink-0 text-saffron-500"
            >
              <path
                fillRule="evenodd"
                d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
                clipRule="evenodd"
              />
            </svg>
            {story.location_name}
          </p>
        )}

        {/* Distance badge (near me) */}
        {story.distance_km != null && (
          <p className="flex items-center gap-1 text-xs font-medium text-blue-600">
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            {story.distance_km.toFixed(1)} km away
          </p>
        )}

        {/* Summary */}
        {story.summary ? (
          <p className="text-sm leading-relaxed text-teal-900/80">
            {story.summary}
          </p>
        ) : (
          <p className="text-sm italic text-teal-400">No summary available.</p>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex shrink-0 flex-col gap-2 border-t border-teal-100 px-4 py-3">
        <Link
          href={`/stories/${story.slug}`}
          className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
          style={{ backgroundColor: "#EA580C" }}
        >
          Read full story
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
          >
            <path
              fillRule="evenodd"
              d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
              clipRule="evenodd"
            />
          </svg>
        </Link>

        {story.town_id && (
          <Link
            href={`/towns/${story.town_id}`}
            className="py-1 text-center text-xs font-medium text-saffron-600 hover:underline"
          >
            More from this town →
          </Link>
        )}
      </div>
    </div>
  );
}
