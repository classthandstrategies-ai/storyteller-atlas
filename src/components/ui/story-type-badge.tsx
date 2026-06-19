"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { storyTypeMeta } from "@/lib/theme";

type StoryType = "documented" | "legend";

interface StoryTypeBadgeProps {
  story_type: StoryType;
  className?: string;
  showIcon?: boolean;
}

function StoryTypeBadge({
  story_type,
  className,
  showIcon = true,
}: StoryTypeBadgeProps) {
  const meta = storyTypeMeta[story_type] ?? storyTypeMeta["documented"];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        meta.color,
        className
      )}
      title={meta.label}
    >
      {showIcon && <span aria-hidden="true">{meta.icon}</span>}
      <span>{meta.label}</span>
    </span>
  );
}

export { StoryTypeBadge };
export type { StoryTypeBadgeProps, StoryType };
