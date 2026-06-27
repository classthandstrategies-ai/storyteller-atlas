"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Polyline,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

interface Stop {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  stop_order: number;
}

const makeIcon = (color: string, size = 14) =>
  L.divIcon({
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4)"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    className: "",
  });

const saffronPulse = L.divIcon({
  html: `<div style="position:relative;width:20px;height:20px">
    <div style="position:absolute;inset:0;border-radius:50%;background:#EA580C;opacity:0.3;animation:ping 1s cubic-bezier(0,0,0.2,1) infinite"></div>
    <div style="position:absolute;inset:3px;border-radius:50%;background:#EA580C;border:2px solid white"></div>
  </div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  className: "",
});

export default function ActiveTourMap({
  stops,
  currentStopIndex,
  completedStops,
  userLocation,
}: {
  stops: Stop[];
  currentStopIndex: number;
  completedStops: string[];
  userLocation: [number, number] | null;
}) {
  const validStops = stops.filter((s) => s.latitude && s.longitude);
  const currentStop = validStops[currentStopIndex];

  const center: [number, number] = currentStop
    ? [currentStop.latitude, currentStop.longitude]
    : (userLocation ??
      (validStops.length
        ? [validStops[0].latitude, validStops[0].longitude]
        : [20.5937, 78.9629]));

  const polylineCoords = validStops.map(
    (s) => [s.latitude, s.longitude] as [number, number]
  );

  return (
    <MapContainer
      center={center}
      zoom={15}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom={false}
      key={currentStopIndex}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Route polyline */}
      {polylineCoords.length > 1 && (
        <Polyline
          positions={polylineCoords}
          color="#EA580C"
          weight={2}
          opacity={0.4}
          dashArray="6 4"
        />
      )}

      {/* Stop markers */}
      {validStops.map((stop, idx) => {
        const isCompleted = completedStops.includes(stop.id);
        const isCurrent = idx === currentStopIndex;
        const icon = isCurrent
          ? saffronPulse
          : isCompleted
            ? makeIcon("#9CA3AF", 12)
            : makeIcon("#1A0F00", 12);

        return (
          <Marker
            key={stop.id}
            position={[stop.latitude, stop.longitude]}
            icon={icon}
          />
        );
      })}

      {/* User location */}
      {userLocation && (
        <>
          <Circle
            center={userLocation}
            radius={20}
            pathOptions={{
              fillColor: "#3b82f6",
              fillOpacity: 0.3,
              color: "#3b82f6",
              weight: 2,
            }}
          />
          <Marker position={userLocation} icon={makeIcon("#3b82f6", 14)} />
        </>
      )}
    </MapContainer>
  );
}
