"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-ink-900 text-white hover:bg-ink-900/80",
        secondary:
          "border-transparent bg-ink-900/10 text-ink-900 hover:bg-ink-900/20",
        outline:
          "border-ink-900/30 text-ink-900 bg-transparent",
        saffron:
          "border-transparent bg-saffron-400 text-white hover:bg-saffron-500",
        maroon:
          "border-transparent bg-maroon-500 text-white hover:bg-maroon-700",
        gold:
          "border-transparent bg-gold-500 text-ink-900 hover:bg-gold-500",
        documented:
          "border-transparent bg-emerald-600 text-white hover:bg-emerald-700",
        legend:
          "border-transparent bg-purple-600 text-white hover:bg-purple-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
