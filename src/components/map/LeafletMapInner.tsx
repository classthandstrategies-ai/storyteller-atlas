"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { eraMeta } from "@/lib/theme";
import type { Story } from "./MapClient";

// Fix default marker icons for Next.js / webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function createEraIcon(era: string, isSelected: boolean): L.DivIcon {
  const meta = (eraMeta as Record<string, { color: string; label: string }>)[
    era
  ];
  const color = meta?.color ?? "#EA580C";
  const initial = (meta?.label ?? era).charAt(0).toUpperCase();
  const size = isSelected ? 34 : 28;
  return L.divIcon({
    html: `<div style="
      width:${size}px;height:${size}px;
      background:${color};
      border:2px solid white;
      border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      color:white;font-weight:700;font-size:${isSelected ? 14 : 11}px;
      box-shadow:${isSelected ? "0 0 0 3px " + color + "66, 0 2px 8px rgba(0,0,0,0.35)" : "0 2px 6px rgba(0,0,0,0.25)"};
      transition:all 0.15s;
      animation:chrono-pop 0.45s ease-out;
    ">${initial}</div>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 4)],
  });
}

// Sub-component: fly to user location when it changes
function FlyToUser({
  location,
}: {
  location: { lat: number; lng: number } | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], 11, { duration: 1.2 });
    }
  }, [location, map]);
  return null;
}

type Props = {
  stories: Story[];
  userLocation: { lat: number; lng: number } | null;
  radiusKm: number;
  isNearMeActive: boolean;
  onStorySelect: (story: Story) => void;
  selectedStoryId: string | null;
};

export default function LeafletMapInner({
  stories,
  userLocation,
  radiusKm,
  isNearMeActive,
  onStorySelect,
  selectedStoryId,
}: Props) {
  return (
    <MapContainer
      center={[20.5937, 78.9629]}
      zoom={5}
      style={{ height: "100%", width: "100%" }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Fly to user on near-me activation */}
      <FlyToUser location={isNearMeActive ? userLocation : null} />

      {/* User location + radius circle */}
      {isNearMeActive && userLocation && (
        <>
          <Circle
            center={[userLocation.lat, userLocation.lng]}
            radius={radiusKm * 1000}
            pathOptions={{
              color: "#2563EB",
              fillColor: "#3B82F6",
              fillOpacity: 0.08,
              weight: 2,
              dashArray: "6 4",
            }}
          />
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={L.divIcon({
              html: `<div style="
                width:18px;height:18px;
                background:#2563EB;
                border:3px solid white;
                border-radius:50%;
                box-shadow:0 0 0 3px #2563EB55, 0 2px 8px rgba(0,0,0,0.3);
              "></div>`,
              className: "",
              iconSize: [18, 18],
              iconAnchor: [9, 9],
            })}
          >
            <Popup>
              <span className="text-sm font-medium text-blue-700">
                You are here
              </span>
            </Popup>
          </Marker>
        </>
      )}

      {/* Story markers */}
      {stories.map((story) => (
        <Marker
          key={story.id}
          position={[story.lat, story.lng]}
          icon={createEraIcon(story.era, story.id === selectedStoryId)}
          eventHandlers={{
            click: () => onStorySelect(story),
          }}
        >
          <Popup>
            <div className="min-w-[160px] max-w-[200px]">
              <p className="mb-0.5 text-xs font-semibold leading-tight text-teal-900">
                {story.title}
              </p>
              {story.location_name && (
                <p className="mb-1 flex items-center gap-1 text-xs text-gray-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3 w-3 shrink-0 text-saffron-500"
                  >
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {story.location_name}
                </p>
              )}
              <button
                onClick={() => onStorySelect(story)}
                className="text-xs font-medium text-saffron-600 hover:underline"
              >
                View story →
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
