"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-saffron-400/10",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(90deg, #F97316/10 25%, #DAA520/15 50%, #F97316/10 75%)",
        backgroundSize: "200% 100%",
        animation: "skeleton-shimmer 1.8s ease-in-out infinite",
      }}
      {...props}
    />
  );
}

export { Skeleton };
