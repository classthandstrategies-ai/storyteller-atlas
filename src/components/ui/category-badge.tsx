"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { categoryMeta, type Category } from "@/lib/theme";
import { categoryIcon } from "@/lib/icons";
import { Tag } from "lucide-react";

interface CategoryBadgeProps {
  category: string;
  className?: string;
  showIcon?: boolean;
}

function CategoryBadge({
  category,
  className,
  showIcon = true,
}: CategoryBadgeProps) {
  const meta = categoryMeta[category as Category];
  const label = meta?.label ?? category;
  const color = meta?.color ?? "#5C4A32";
  const Icon = categoryIcon[category as Category] ?? Tag;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        className
      )}
      style={{
        backgroundColor: `${color}14`,
        color,
        border: `1px solid ${color}2e`,
      }}
      title={label}
    >
      {showIcon && <Icon className="h-3 w-3" strokeWidth={2} />}
      <span>{label}</span>
    </span>
  );
}

export { CategoryBadge };
export type { CategoryBadgeProps };
