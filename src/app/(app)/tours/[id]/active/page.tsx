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
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tourTitle, setTourTitle] = useState("");
  const [heritageScore, setHeritageScore] = useState(0);

  useEffect(() => {
    async function load() {
      const [tourRes, stopsRes] = await Promise.all([
        supabase.from("tours").select("title, heritage_score").eq("id", tourId).single(),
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

    const { data: { user } } = await supabase.auth.getUser();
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
  }, [currentStop, completedStops, currentStopIndex, stops.length, tourId, supabase]);

  const progress = stops.length > 0 ? (completedStops.length / stops.length) * 100 : 0;

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-ink-900">
        <div className="text-gold-500 text-lg animate-pulse">Loading tour...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-ink-900 overflow-hidden">
      {/* Progress bar */}
      <div className="h-1.5 bg-white/10 flex-shrink-0">
        <div
          className="h-full bg-saffron-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-white/60 hover:text-white text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Exit
        </button>
        <h1 className="text-white font-semibold text-sm truncate max-w-[60%]">{tourTitle}</h1>
        <span className="text-gold-500 text-sm font-medium">
          {completedStops.length}/{stops.length}
        </span>
      </div>

      {/* Map — top half */}
      <div className="flex-1 min-h-0">
        <ActiveTourMap
          stops={stops}
          currentStopIndex={currentStopIndex}
          completedStops={completedStops}
          userLocation={userLocation}
        />
      </div>

      {/* Stop panel — bottom half */}
      <div className="h-64 bg-white flex flex-col flex-shrink-0 rounded-t-2xl shadow-2xl">
        {currentStop ? (
          <div className="p-5 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-full bg-saffron-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {currentStopIndex + 1}
              </span>
              <h2 className="font-serif font-semibold text-ink-900 text-lg leading-tight">
                {currentStop.title}
              </h2>
            </div>

            {currentStop.description && (
              <p className="text-sm text-ink-900/60 line-clamp-3 flex-1">
                {currentStop.description}
              </p>
            )}

            <div className="flex items-center justify-between mt-3">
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
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold rounded-xl text-sm transition-colors"
              >
                Mark as Visited <Check className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-ink-900/40">
            <p>No stops available.</p>
          </div>
        )}
      </div>

      {/* Completion modal */}
      {isComplete && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50 p-6">
          {/* CSS-only confetti */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-4 rounded-sm animate-bounce"
                style={{
                  left: `${(i * 5) % 100}%`,
                  top: `${(i * 7) % 60}%`,
                  background: ["#EA580C", "#DAA520", "#800020", "#22c55e", "#3b82f6"][i % 5],
                  animationDelay: `${(i * 0.1) % 1}s`,
                  animationDuration: `${0.8 + (i % 5) * 0.2}s`,
                  transform: `rotate(${i * 18}deg)`,
                }}
              />
            ))}
          </div>

          <div className="bg-white rounded-2xl p-8 text-center max-w-sm w-full shadow-2xl relative z-10">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-100">
              <Trophy className="h-8 w-8 text-gold-500" strokeWidth={1.5} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-ink-900 mb-1">
              Tour Complete!
            </h2>
            <p className="text-ink-900/60 mb-4">
              You visited all {stops.length} stops.
            </p>
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-6">
              <p className="text-xs text-ink-900/50 uppercase tracking-wide mb-1">
                Heritage Score Earned
              </p>
              <p className="text-3xl font-bold text-gold-500">+{heritageScore}</p>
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
                className="flex-1 border border-saffron-500 text-saffron-500 py-2 rounded-xl text-sm font-medium hover:bg-saffron-50 transition-colors"
              >
                Share
              </button>
              <button
                onClick={() => router.push("/tours")}
                className="flex-1 bg-saffron-500 text-white py-2 rounded-xl text-sm font-medium hover:bg-saffron-600 transition-colors"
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
