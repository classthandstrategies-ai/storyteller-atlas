"use client";

import dynamic from "next/dynamic";

const TourRouteMapInner = dynamic(() => import("./TourRouteMapInner"), { ssr: false });

export default function TourRouteMap({
  stops,
}: {
  stops: [number, number][];
}) {
  return (
    <div className="h-64 rounded-xl overflow-hidden border border-teal-200 shadow-sm">
      <TourRouteMapInner stops={stops} />
    </div>
  );
}
