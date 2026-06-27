// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";

export async function getElders(filters?: {
  townId?: string;
  isLastWitness?: boolean;
}) {
  const supabase = await createServerSupabase();
  let query = supabase
    .from("elders")
    .select(
      `
      *,
      towns(name),
      oral_histories(count)
    `
    )
    .order("name");

  if (filters?.townId) {
    query = query.eq("town_id", filters.townId);
  }
  if (filters?.isLastWitness !== undefined) {
    query = query.eq("is_last_witness", filters.isLastWitness);
  }

  const { data, error } = await query;
  if (error) return { elders: null, error };
  return { elders: data, error: null };
}

export async function getElderById(id: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("elders")
    .select(
      `
      *,
      towns(name),
      oral_histories(*)
    `
    )
    .eq("id", id)
    .single();

  if (error) return { elder: null, error };
  return { elder: data, error: null };
}

export async function createElder(data: {
  name: string;
  town_id: string;
  age?: number;
  is_last_witness?: boolean;
  expertise_areas?: string[];
  bio?: string;
  photo_url?: string;
  contact_info?: string;
}) {
  const supabase = await createServerSupabase();
  const { data: elder, error } = await supabase
    .from("elders")
    .insert(data)
    .select()
    .single();

  if (error) return { elder: null, error };
  return { elder, error: null };
}

export async function getOralHistories(elderId?: string) {
  const supabase = await createServerSupabase();
  let query = supabase
    .from("oral_histories")
    .select(
      `
      *,
      elders(name),
      interviewer:profiles!interviewer_id(full_name)
    `
    )
    .order("recorded_at", { ascending: false });

  if (elderId) {
    query = query.eq("elder_id", elderId);
  }

  const { data, error } = await query;
  if (error) return { histories: null, error };
  return { histories: data, error: null };
}

export async function createOralHistory(data: {
  elder_id: string;
  interviewer_id: string;
  title: string;
  transcript?: string;
  audio_url?: string;
  video_url?: string;
  duration_minutes?: number;
  language?: string;
  topics?: string[];
  linked_story_id?: string;
  recorded_at?: string;
}) {
  const supabase = await createServerSupabase();
  const { data: history, error } = await supabase
    .from("oral_histories")
    .insert(data)
    .select()
    .single();

  if (error) return { history: null, error };
  return { history, error: null };
}

export async function getOralHistoryById(id: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("oral_histories")
    .select(
      `
      *,
      elders(*),
      interviewer:profiles!interviewer_id(full_name, avatar_url),
      linked_story:stories!linked_story_id(id, title, slug)
    `
    )
    .eq("id", id)
    .single();

  if (error) return { history: null, error };
  return { history: data, error: null };
}
