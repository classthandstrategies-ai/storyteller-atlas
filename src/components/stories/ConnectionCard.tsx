import Link from "next/link";
import { eraMeta, type Era } from "@/lib/theme";
import { Crown, Tag, Layers, ArrowUpRight, MapPin } from "lucide-react";
import type { Connection } from "@/server/actions/connections";

const KIND_ICON = { dynasty: Crown, tag: Tag, theme: Layers } as const;

/**
 * A connected-story card whose hero element is the REASON it connects —
 * the thread, not just the destination.
 */
export default function ConnectionCard({ c }: { c: Connection }) {
  const eraMd = c.era ? eraMeta[c.era as Era] : null;
  const eraColor = eraMd?.color ?? "#5C4A32";
  const Icon = KIND_ICON[c.kind];

  return (
    <Link
      href={`/stories/${c.slug}`}
      className="card-engraved group flex flex-col rounded-xl bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      {/* The thread — why these two stories connect */}
      <div className="mb-3 flex items-center gap-1.5">
        <span
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{ backgroundColor: `${eraColor}1A`, color: eraColor }}
        >
          <Icon className="h-3 w-3" strokeWidth={2} />
          {c.reason}
        </span>
      </div>

      <h3 className="line-clamp-2 font-serif text-base leading-snug text-ink-900 transition-colors group-hover:text-teal-700">
        {c.title}
      </h3>
      {c.summary && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-500">
          {c.summary}
        </p>
      )}

      <div className="mt-3 flex items-center gap-1 border-t border-ink-200/70 pt-2.5 text-xs text-ink-400">
        {c.town_name && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {c.town_name}
          </span>
        )}
        <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-ink-300 transition-colors group-hover:text-teal-600" />
      </div>
    </Link>
  );
}
