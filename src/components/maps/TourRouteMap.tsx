"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet default icon in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface StopMarker {
  lat: number;
  lng: number;
  title: string;
}

interface TourRouteMapProps {
  markers: StopMarker[];
  className?: string;
}

function FitBounds({ markers }: { markers: StopMarker[] }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [markers, map]);
  return null;
}

export default function TourRouteMap({
  markers,
  className,
}: TourRouteMapProps) {
  const center: [number, number] =
    markers.length > 0 ? [markers[0].lat, markers[0].lng] : [20.5937, 78.9629]; // India default

  const polylinePositions: [number, number][] = markers.map((m) => [
    m.lat,
    m.lng,
  ]);

  const createNumberedIcon = (n: number) =>
    L.divIcon({
      className: "",
      html: `<div style="width:28px;height:28px;border-radius:50%;background:#EA580C;color:white;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">${n}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

  return (
    <div
      className={`overflow-hidden rounded-xl border border-teal-200 ${className ?? "h-72"}`}
    >
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.length > 1 && (
          <Polyline
            positions={polylinePositions}
            pathOptions={{
              color: "#EA580C",
              weight: 3,
              opacity: 0.8,
              dashArray: "6 4",
            }}
          />
        )}
        {markers.map((marker, i) => (
          <Marker
            key={i}
            position={[marker.lat, marker.lng]}
            icon={createNumberedIcon(i + 1)}
          >
            <Popup>
              <strong>{marker.title || `Stop ${i + 1}`}</strong>
            </Popup>
          </Marker>
        ))}
        <FitBounds markers={markers} />
      </MapContainer>
    </div>
  );
}
