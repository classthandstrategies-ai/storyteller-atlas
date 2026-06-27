// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { distanceKm } from "@/lib/utils";

export async function getStoriesNearLocation(
  lat: number,
  lng: number,
  radiusKm: number,
  filters?: {
    category?: string;
    era?: string;
    is_published?: boolean;
  }
) {
  try {
    const supabase = await createServerSupabase();

    // Bounding box approximation: 1 degree lat ≈ 111 km
    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

    let query = supabase
      .from("stories")
      .select("*, towns(id, name, latitude, longitude)")
      .gte("latitude", lat - latDelta)
      .lte("latitude", lat + latDelta)
      .gte("longitude", lng - lngDelta)
      .lte("longitude", lng + lngDelta)
      .eq("is_published", filters?.is_published ?? true);

    if (filters?.category) {
      query = query.eq("category", filters.category);
    }
    if (filters?.era) {
      query = query.eq("era", filters.era);
    }

    const { data, error } = await query;

    if (error || !data) return [];

    // Haversine distance filter + attach distance_km
    return (data as any[])
      .map((story) => ({
        ...story,
        distance_km: distanceKm(lat, lng, story.latitude, story.longitude),
      }))
      .filter((story) => story.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);
  } catch {
    return [];
  }
}

export async function getTownsNearLocation(
  lat: number,
  lng: number,
  radiusKm: number
) {
  try {
    const supabase = await createServerSupabase();

    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

    const { data, error } = await supabase
      .from("towns")
      .select("*")
      .gte("latitude", lat - latDelta)
      .lte("latitude", lat + latDelta)
      .gte("longitude", lng - lngDelta)
      .lte("longitude", lng + lngDelta);

    if (error || !data) return [];

    return (data as any[])
      .map((town) => ({
        ...town,
        distance_km: distanceKm(lat, lng, town.latitude, town.longitude),
      }))
      .filter((town) => town.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);
  } catch {
    return [];
  }
}

export async function checkGeofence(
  lat: number,
  lng: number,
  townId: string
): Promise<{ inside: boolean; distanceKm: number } | null> {
  try {
    const supabase = await createServerSupabase();

    const { data: town, error } = await supabase
      .from("towns")
      .select("latitude, longitude")
      .eq("id", townId)
      .single();

    if (error || !town) return null;

    const distance = distanceKm(lat, lng, town.latitude, town.longitude);
    return {
      inside: distance <= 5,
      distanceKm: distance,
    };
  } catch {
    return null;
  }
}

export async function getNearbyTourStops(
  lat: number,
  lng: number,
  radiusKm: number
) {
  try {
    const supabase = await createServerSupabase();

    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

    const { data, error } = await supabase
      .from("tour_stops")
      .select("*, walking_tours(id, title, slug)")
      .gte("latitude", lat - latDelta)
      .lte("latitude", lat + latDelta)
      .gte("longitude", lng - lngDelta)
      .lte("longitude", lng + lngDelta);

    if (error || !data) return [];

    return (data as any[])
      .map((stop) => ({
        ...stop,
        distance_km: distanceKm(lat, lng, stop.latitude, stop.longitude),
      }))
      .filter((stop) => stop.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);
  } catch {
    return [];
  }
}
