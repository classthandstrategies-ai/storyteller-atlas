// @ts-nocheck
"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { ArrowLeft, Check, Trophy } from "lucide-react";

const ActiveTourMap = dynamic(() => import("./ActiveTourMap"), { ssr: false });

interface Stop {
  id: string;
  title: string;
  description: string | null;
  latitude: number;
  longitude: number;
  stop_order: number;
}

function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function ActiveTourPage() {
  const params = useParams();
  const router = useRouter();
  const tourId = params.id as string;
  const supabase = createClient();

  const [stops, setStops] = useState<Stop[]>([]);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [completedStops, setCompletedStops] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tourTitle, setTourTitle] = useState("");
  const [heritageScore, setHeritageScore] = useState(0);

  useEffect(() => {
    async function load() {
      const [tourRes, stopsRes] = await Promise.all([
        supabase
          .from("tours")
          .select("title, heritage_score")
          .eq("id", tourId)
          .single(),
        supabase
          .from("tour_stops")
          .select("id, title, description, latitude, longitude, stop_order")
          .eq("tour_id", tourId)
          .order("stop_order", { ascending: true }),
      ]);
      setTourTitle(tourRes.data?.title ?? "");
      setHeritageScore(tourRes.data?.heritage_score ?? 50);
      setStops(stopsRes.data ?? []);
      setLoading(false);
    }
    load();
  }, [tourId]);

  // GPS tracking
  useEffect(() => {
    if (!navigator.geolocation) return;
    const watcher = navigator.geolocation.watchPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(watcher);
  }, []);

  const currentStop = stops[currentStopIndex];

  const distanceToCurrentStop =
    userLocation && currentStop
      ? haversineDistance(
          userLocation[0],
          userLocation[1],
          currentStop.latitude,
          currentStop.longitude
        )
      : null;

  const markVisited = useCallback(async () => {
    if (!currentStop) return;
    const newCompleted = [...completedStops, currentStop.id];
    setCompletedStops(newCompleted);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("tour_progress").upsert({
        tour_id: tourId,
        user_id: user.id,
        completed_stops: newCompleted,
        current_stop_index: currentStopIndex + 1,
        updated_at: new Date().toISOString(),
      });
    }

    if (currentStopIndex + 1 >= stops.length) {
      setIsComplete(true);
    } else {
      setCurrentStopIndex((i) => i + 1);
    }
  }, [
    currentStop,
    completedStops,
    currentStopIndex,
    stops.length,
    tourId,
    supabase,
  ]);

  const progress =
    stops.length > 0 ? (completedStops.length / stops.length) * 100 : 0;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-ink-900">
        <div className="animate-pulse text-lg text-gold-500">
          Loading tour...
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-ink-900">
      {/* Progress bar */}
      <div className="h-1.5 flex-shrink-0 bg-white/10">
        <div
          className="h-full bg-saffron-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Header */}
      <div className="flex flex-shrink-0 items-center justify-between px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm text-white/60 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Exit
        </button>
        <h1 className="max-w-[60%] truncate text-sm font-semibold text-white">
          {tourTitle}
        </h1>
        <span className="text-sm font-medium text-gold-500">
          {completedStops.length}/{stops.length}
        </span>
      </div>

      {/* Map — top half */}
      <div className="min-h-0 flex-1">
        <ActiveTourMap
          stops={stops}
          currentStopIndex={currentStopIndex}
          completedStops={completedStops}
          userLocation={userLocation}
        />
      </div>

      {/* Stop panel — bottom half */}
      <div className="flex h-64 flex-shrink-0 flex-col rounded-t-2xl bg-white shadow-2xl">
        {currentStop ? (
          <div className="flex h-full flex-col p-5">
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-saffron-500 text-xs font-bold text-white">
                {currentStopIndex + 1}
              </span>
              <h2 className="font-serif text-lg font-semibold leading-tight text-ink-900">
                {currentStop.title}
              </h2>
            </div>

            {currentStop.description && (
              <p className="line-clamp-3 flex-1 text-sm text-ink-900/60">
                {currentStop.description}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between">
              {distanceToCurrentStop !== null ? (
                <span className="text-sm text-ink-900/50">
                  {distanceToCurrentStop < 1000
                    ? `${Math.round(distanceToCurrentStop)} m away`
                    : `${(distanceToCurrentStop / 1000).toFixed(1)} km away`}
                </span>
              ) : (
                <span className="text-sm text-ink-900/40">Locating...</span>
              )}
              <button
                onClick={markVisited}
                className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-saffron-600"
              >
                Mark as Visited <Check className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-ink-900/40">
            <p>No stops available.</p>
          </div>
        )}
      </div>

      {/* Completion modal */}
      {isComplete && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
          {/* CSS-only confetti */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute h-4 w-2 animate-bounce rounded-sm"
                style={{
                  left: `${(i * 5) % 100}%`,
                  top: `${(i * 7) % 60}%`,
                  background: [
                    "#EA580C",
                    "#DAA520",
                    "#800020",
                    "#22c55e",
                    "#3b82f6",
                  ][i % 5],
                  animationDelay: `${(i * 0.1) % 1}s`,
                  animationDuration: `${0.8 + (i % 5) * 0.2}s`,
                  transform: `rotate(${i * 18}deg)`,
                }}
              />
            ))}
          </div>

          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-100">
              <Trophy className="h-8 w-8 text-gold-500" strokeWidth={1.5} />
            </div>
            <h2 className="mb-1 font-serif text-2xl font-bold text-ink-900">
              Tour Complete!
            </h2>
            <p className="mb-4 text-ink-900/60">
              You visited all {stops.length} stops.
            </p>
            <div className="mb-6 rounded-xl border border-teal-200 bg-teal-50 p-4">
              <p className="mb-1 text-xs uppercase tracking-wide text-ink-900/50">
                Heritage Score Earned
              </p>
              <p className="text-3xl font-bold text-gold-500">
                +{heritageScore}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: `I completed "${tourTitle}" on Storyteller Atlas!`,
                      text: `Just walked ${stops.length} heritage stops and earned ${heritageScore} points.`,
                      url: window.location.href,
                    });
                  }
                }}
                className="flex-1 rounded-xl border border-saffron-500 py-2 text-sm font-medium text-saffron-500 transition-colors hover:bg-saffron-50"
              >
                Share
              </button>
              <button
                onClick={() => router.push("/tours")}
                className="flex-1 rounded-xl bg-saffron-500 py-2 text-sm font-medium text-white transition-colors hover:bg-saffron-600"
              >
                More Tours
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
