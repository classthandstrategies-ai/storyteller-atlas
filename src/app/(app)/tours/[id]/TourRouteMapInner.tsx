"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function TourRouteMapInner({
  stops,
}: {
  stops: [number, number][];
}) {
  if (!stops.length) return null;

  const center: [number, number] = [
    stops.reduce((s, c) => s + c[0], 0) / stops.length,
    stops.reduce((s, c) => s + c[1], 0) / stops.length,
  ];

  return (
    <MapContainer
      center={center}
      zoom={14}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={stops} color="#EA580C" weight={3} />
      {stops.map((pos, idx) => (
        <Marker key={idx} position={pos} icon={defaultIcon}>
          <Popup>Stop {idx + 1}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
