"use client";

// Live, WYSIWYG preview of a story as it is being drafted. Deliberately mirrors
// the published article view (src/app/(app)/stories/[slug]/page.tsx) — same
// badges, serif title, .parchment / .legend-bg body and prose markdown render —
// so "what you see while writing" is what readers will see. Reused by the
// contribute wizard's Write step and its Review step.

import ReactMarkdown from "react-markdown";
import { MapPin, ScrollText, Feather } from "lucide-react";
import {
  eraMeta,
  categoryMeta,
  storyTypeMeta,
  type Era,
  type Category,
  type StoryType,
} from "@/lib/theme";
import { categoryIcon, storyTypeIcon } from "@/lib/icons";

export interface StoryPreviewProps {
  title?: string;
  summary?: string;
  content?: string;
  storyType?: StoryType | "";
  category?: Category | "";
  era?: Era | "";
  townName?: string;
}

export default function StoryPreview({
  title,
  summary,
  content,
  storyType,
  category,
  era,
  townName,
}: StoryPreviewProps) {
  const isLegend = storyType === "legend";

  const eraMd = era ? eraMeta[era as Era] : null;
  const catMd = category ? categoryMeta[category as Category] : null;
  const typeMd = storyType ? storyTypeMeta[storyType as StoryType] : null;

  const CatIcon = category
    ? (categoryIcon[category as Category] ?? ScrollText)
    : ScrollText;
  const TypeIcon = storyType
    ? (storyTypeIcon[storyType as StoryType] ?? ScrollText)
    : ScrollText;

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200 bg-card">
      {/* Header — mirrors the article hero */}
      <div
        className={`border-b border-ink-200 px-5 pb-4 pt-5 ${isLegend ? "legend-bg" : "parchment"}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {eraMd && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: eraMd.color }}
            >
              {eraMd.label}
            </span>
          )}
          {catMd && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-maroon-200 bg-maroon-50/60 px-3 py-1 text-xs font-semibold text-maroon-600">
              <CatIcon className="h-3.5 w-3.5" strokeWidth={2} /> {catMd.label}
            </span>
          )}
          {typeMd && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isLegend
                  ? "border-maroon-200 bg-maroon-50/60 text-maroon-600"
                  : "border-teal-200 bg-teal-50/70 text-teal-700"
              }`}
            >
              <TypeIcon className="h-3.5 w-3.5" strokeWidth={2} />{" "}
              {typeMd.label}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-serif text-2xl leading-[1.12] text-ink-900 md:text-3xl">
          {title || <span className="text-ink-400">Your story title…</span>}
        </h1>

        {summary && (
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            {summary}
          </p>
        )}

        {townName && (
          <div className="mt-3 flex items-center gap-1.5 text-sm text-ink-500">
            <MapPin className="h-4 w-4" strokeWidth={1.75} /> {townName}
          </div>
        )}
      </div>

      {/* Body — identical render path to the published article */}
      <div className={`p-5 md:p-6 ${isLegend ? "legend-bg" : "parchment"}`}>
        <div className="mb-4 flex items-center gap-2.5 border-b border-ink-300/60 pb-3">
          {isLegend ? (
            <Feather className="h-5 w-5 text-maroon-500" strokeWidth={1.75} />
          ) : (
            <ScrollText className="h-5 w-5 text-teal-700" strokeWidth={1.75} />
          )}
          <span
            className={`text-sm font-medium ${isLegend ? "text-maroon-600" : "text-teal-700"}`}
          >
            {isLegend
              ? "A folk legend passed down through generations"
              : "A documented account with historical basis"}
          </span>
        </div>
        {content?.trim() ? (
          <div className="prose prose-stone max-w-none font-serif leading-[1.85] text-ink-800 prose-headings:font-serif prose-headings:text-ink-900 prose-a:text-teal-700">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <p className="font-serif italic text-ink-400">
            Start writing and your story will appear here, exactly as readers
            will see it.
          </p>
        )}
      </div>
    </div>
  );
}
