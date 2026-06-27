// @ts-nocheck
"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { getStoriesNearLocation } from "@/server/actions/geo";
import { eraMeta } from "@/lib/theme";
import MapFilterPanel from "./MapFilterPanel";
import MapStoryDrawer from "./MapStoryDrawer";
import MapLegend from "./MapLegend";
import ChronoTimeline from "./ChronoTimeline";
import { LocateFixed } from "lucide-react";

// Dynamically import the actual Leaflet map to avoid SSR issues
const LeafletMapInner = dynamic(() => import("./LeafletMapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-teal-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-saffron-600 border-t-transparent" />
        <p className="text-sm text-teal-800">Rendering map…</p>
      </div>
    </div>
  ),
});

export type StoryFilters = {
  era: string | null;
  category: string | null;
  story_type: "all" | "documented" | "legend";
  showTours: boolean;
};

export type Story = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  era: string;
  category: string | null;
  story_type: string;
  lat: number;
  lng: number;
  location_name: string | null;
  town_id: string | null;
  cover_image_url: string | null;
  distance_km?: number;
};

const DEFAULT_FILTERS: StoryFilters = {
  era: null,
  category: null,
  story_type: "all",
  showTours: false,
};

// Eras in chronological order — drives the Chronoscape timeline sweep.
const ERA_ORDER = Object.keys(eraMeta);

export default function MapClient() {
  const [filters, setFilters] = useState<StoryFilters>(DEFAULT_FILTERS);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [isNearMeActive, setIsNearMeActive] = useState(false);
  const [allStories, setAllStories] = useState<Story[]>([]);
  const [nearbyStories, setNearbyStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [nearMeLoading, setNearMeLoading] = useState(false);
  const [playStep, setPlayStep] = useState<number | null>(null); // Chronoscape sweep index; null = idle

  // Fetch all published stories on mount
  useEffect(() => {
    async function fetchStories() {
      setIsLoading(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("stories")
          .select(
            "id, slug, title, summary, era, category, story_type, lat, lng, location_name, town_id, cover_image_url"
          )
          .eq("status", "published")
          .not("lat", "is", null)
          .not("lng", "is", null);
        if (!error && data) {
          setAllStories(data as Story[]);
        }
      } finally {
        setIsLoading(false);
      }
    }
    fetchStories();
  }, []);

  // Fetch nearby stories when near me is active or radius changes
  const fetchNearby = useCallback(
    async (lat: number, lng: number, km: number) => {
      setNearMeLoading(true);
      try {
        const result = await getStoriesNearLocation(lat, lng, km);
        if (result?.data) {
          setNearbyStories(result.data as Story[]);
        }
      } finally {
        setNearMeLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isNearMeActive && userLocation) {
      fetchNearby(userLocation.lat, userLocation.lng, radiusKm);
    }
  }, [isNearMeActive, userLocation, radiusKm, fetchNearby]);

  const handleNearMe = useCallback(() => {
    if (isNearMeActive) {
      setIsNearMeActive(false);
      setUserLocation(null);
      setNearbyStories([]);
      return;
    }
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setIsNearMeActive(true);
      },
      () => {
        alert(
          "Unable to retrieve your location. Please allow location access."
        );
      }
    );
  }, [isNearMeActive]);

  // Chronoscape: when playing, step the era filter forward through time,
  // then finish on "all ages" lit together.
  useEffect(() => {
    if (playStep === null) return;
    if (playStep >= ERA_ORDER.length) {
      setFilters((f) => ({ ...f, era: null }));
      setPlayStep(null);
      return;
    }
    setFilters((f) => ({ ...f, era: ERA_ORDER[playStep] }));
    const t = setTimeout(
      () => setPlayStep((s) => (s === null ? null : s + 1)),
      1700
    );
    return () => clearTimeout(t);
  }, [playStep]);

  const handleSelectEra = useCallback((era: string | null) => {
    setPlayStep(null); // a manual pick stops the sweep
    setFilters((f) => ({ ...f, era }));
  }, []);

  const handleTogglePlay = useCallback(() => {
    setPlayStep((p) => (p === null ? 0 : null));
  }, []);

  // Apply client-side filters. `base` respects every filter EXCEPT era, so the
  // Chronoscape timeline can show a per-era story count while one era is active.
  const sourceStories = isNearMeActive ? nearbyStories : allStories;
  const base = sourceStories.filter((s) => {
    if (filters.category && s.category !== filters.category) return false;
    if (filters.story_type !== "all" && s.story_type !== filters.story_type)
      return false;
    return true;
  });
  const filteredStories = filters.era
    ? base.filter((s) => s.era === filters.era)
    : base;

  const eraCounts: Record<string, number> = {};
  for (const s of base) eraCounts[s.era] = (eraCounts[s.era] ?? 0) + 1;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Left sidebar */}
      <MapFilterPanel
        filters={filters}
        setFilters={setFilters}
        storyCount={filteredStories.length}
        radiusKm={radiusKm}
        setRadiusKm={setRadiusKm}
        isNearMeActive={isNearMeActive}
        isLoading={isLoading || nearMeLoading}
      />

      {/* Map area */}
      <div className="relative flex-1">
        <LeafletMapInner
          stories={filteredStories}
          userLocation={userLocation}
          radiusKm={radiusKm}
          isNearMeActive={isNearMeActive}
          onStorySelect={setSelectedStory}
          selectedStoryId={selectedStory?.id ?? null}
        />

        {/* Chronoscape — floating timeline scrubber, bottom-center */}
        <ChronoTimeline
          eras={ERA_ORDER.map((k) => ({
            key: k,
            label: eraMeta[k].label,
            period: eraMeta[k].period,
            color: eraMeta[k].color,
          }))}
          activeEra={filters.era}
          counts={eraCounts}
          playing={playStep !== null}
          onSelectEra={handleSelectEra}
          onTogglePlay={handleTogglePlay}
        />

        {/* Near Me button — floating bottom-right */}
        <button
          onClick={handleNearMe}
          className={[
            "absolute bottom-8 right-4 z-[1000] flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-lg transition-all",
            isNearMeActive
              ? "bg-saffron-600 text-white ring-2 ring-saffron-300"
              : "bg-white text-saffron-700 ring-1 ring-saffron-200 hover:bg-saffron-50",
          ].join(" ")}
        >
          <LocateFixed className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          {isNearMeActive ? "Exit Near Me" : "Near Me"}
        </button>

        {/* Legend — floating bottom-left */}
        <MapLegend />
      </div>

      {/* Right drawer */}
      <MapStoryDrawer
        story={selectedStory}
        onClose={() => setSelectedStory(null)}
      />
    </div>
  );
}
