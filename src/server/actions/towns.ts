// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getTownsByState(stateId: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("towns")
    .select(
      `
      *,
      states(name),
      stories(count),
      walking_tours(count)
    `
    )
    .eq("state_id", stateId)
    .order("name");

  if (error) return { towns: null, error };
  return { towns: data, error: null };
}

export async function getAllStates() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("states")
    .select("*")
    .order("name");

  if (error) return { states: null, error };
  return { states: data, error: null };
}

export async function getTownById(id: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("towns")
    .select(
      `
      *,
      states(name),
      stories(count),
      walking_tours(count),
      elders(count)
    `
    )
    .eq("id", id)
    .single();

  if (error) return { town: null, error };
  return { town: data, error: null };
}

export async function createTown(data: {
  name: string;
  state_id: string;
  district?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  established_year?: number;
  population?: number;
  languages?: string[];
  cover_image_url?: string;
}) {
  const supabase = await createServerSupabase();
  const { data: town, error } = await supabase
    .from("towns")
    .insert(data)
    .select()
    .single();

  if (error) return { town: null, error };
  revalidatePath("/towns");
  return { town, error: null };
}

export async function searchTowns(query: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("towns")
    .select(
      `
      *,
      states(name)
    `
    )
    .ilike("name", `%${query}%`)
    .order("name")
    .limit(20);

  if (error) return { towns: null, error };
  return { towns: data, error: null };
}
