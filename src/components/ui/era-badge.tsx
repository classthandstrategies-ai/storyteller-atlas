"use client";
import { cn } from "@/lib/utils";
import { eraMeta } from "@/lib/theme";

interface EraBadgeProps {
  era: string;
  /** kept for backwards-compat; the dot replaces the old emoji */
  showEmoji?: boolean;
  className?: string;
}

export function EraBadge({ era, showEmoji = true, className }: EraBadgeProps) {
  const meta = eraMeta[era as keyof typeof eraMeta] ?? eraMeta.timeless;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        className
      )}
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.color}33`,
      }}
    >
      {showEmoji && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: meta.color }}
        />
      )}
      {meta.label}
    </span>
  );
}
