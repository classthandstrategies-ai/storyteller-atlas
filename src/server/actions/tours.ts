// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getTours(filters?: {
  townId?: string;
  difficulty?: string;
  authorId?: string;
}) {
  const supabase = await createServerSupabase();
  let query = supabase
    .from("walking_tours")
    .select(
      `
      *,
      towns(name),
      tour_stops(count),
      tour_reviews(rating)
    `
    )
    .order("created_at", { ascending: false });

  if (filters?.townId) query = query.eq("town_id", filters.townId);
  if (filters?.difficulty) query = query.eq("difficulty", filters.difficulty);
  if (filters?.authorId) query = query.eq("author_id", filters.authorId);

  const { data, error } = await query;
  if (error) return { tours: null, error };

  const toursWithAvgRating = (data || []).map((tour) => {
    const reviews = tour.tour_reviews || [];
    const avg =
      reviews.length > 0
        ? reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) /
          reviews.length
        : null;
    return {
      ...tour,
      avg_rating: avg,
      stop_count: tour.tour_stops?.[0]?.count ?? 0,
    };
  });

  return { tours: toursWithAvgRating, error: null };
}

export async function getTourById(id: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("walking_tours")
    .select(
      `
      *,
      towns(name),
      author:profiles!author_id(full_name, avatar_url),
      tour_stops(*, stories(id, title, slug)),
      tour_reviews(*, reviewer:profiles!reviewer_id(full_name, avatar_url))
    `
    )
    .eq("id", id)
    .order("sequence", { referencedTable: "tour_stops", ascending: true })
    .order("created_at", { referencedTable: "tour_reviews", ascending: false })
    .single();

  if (error) return { tour: null, error };
  return { tour: data, error: null };
}

export async function createTour(data: {
  title: string;
  description?: string;
  town_id: string;
  difficulty: "Easy" | "Moderate" | "Challenging";
  distance_km?: number;
  duration_minutes?: number;
  cover_image_url?: string;
  author_id: string;
}) {
  const supabase = await createServerSupabase();
  const { data: tour, error } = await supabase
    .from("walking_tours")
    .insert(data)
    .select()
    .single();

  if (error) return { tour: null, error };
  revalidatePath("/tours");
  return { tour, error: null };
}

export async function createTourStop(data: {
  tour_id: string;
  title: string;
  description?: string;
  latitude: number;
  longitude: number;
  sequence: number;
  linked_story_id?: string;
  image_url?: string;
}) {
  const supabase = await createServerSupabase();
  const { data: stop, error } = await supabase
    .from("tour_stops")
    .insert(data)
    .select()
    .single();

  if (error) return { stop: null, error };
  return { stop, error: null };
}

export async function updateTourProgress(
  tourId: string,
  userId: string,
  completedStops: string[]
) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("tour_progress")
    .upsert(
      {
        tour_id: tourId,
        user_id: userId,
        completed_stops: completedStops,
        last_updated: new Date().toISOString(),
      },
      { onConflict: "tour_id,user_id" }
    )
    .select()
    .single();

  if (error) return { progress: null, error };
  return { progress: data, error: null };
}

export async function submitTourReview(data: {
  tour_id: string;
  reviewer_id: string;
  rating: number;
  comment?: string;
}) {
  const supabase = await createServerSupabase();
  const { data: review, error } = await supabase
    .from("tour_reviews")
    .insert(data)
    .select()
    .single();

  if (error) return { review: null, error };
  revalidatePath(`/tours/${data.tour_id}`);
  return { review, error: null };
}
