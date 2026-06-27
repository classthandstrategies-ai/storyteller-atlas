"use client";

import dynamic from "next/dynamic";

const MapInner = dynamic(() => import("./TownMapInner"), { ssr: false });

export default function TownMap({
  lat,
  lng,
  name,
}: {
  lat: number;
  lng: number;
  name: string;
}) {
  return (
    <div className="h-48 overflow-hidden rounded-xl border border-teal-200 shadow-sm">
      <MapInner lat={lat} lng={lng} name={name} />
    </div>
  );
}
