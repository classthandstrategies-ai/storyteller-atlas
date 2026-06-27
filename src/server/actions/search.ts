// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";

type Story = Record<string, unknown>;
type Town = Record<string, unknown>;
type Tour = Record<string, unknown>;
type Elder = Record<string, unknown>;

type SearchFilters = {
  type?: "story" | "town" | "tour" | "elder";
  era?: string;
  category?: string;
};

type GlobalSearchResult = {
  stories: Story[];
  towns: Town[];
  tours: Tour[];
  elders: Elder[];
  total: number;
};

export async function globalSearch(
  query: string,
  filters?: SearchFilters
): Promise<GlobalSearchResult> {
  const empty: GlobalSearchResult = {
    stories: [],
    towns: [],
    tours: [],
    elders: [],
    total: 0,
  };

  if (!query || query.trim().length < 2) return empty;

  try {
    const supabase = await createServerSupabase();
    const q = `%${query.trim()}%`;
    const searchType = filters?.type;

    const storyQuery = async (): Promise<Story[]> => {
      if (searchType && searchType !== "story") return [];
      let builder = supabase
        .from("stories")
        .select(
          "id, title, summary, slug, category, era, lat, lng, towns(name)"
        )
        .eq("is_published", true)
        .or(`title.ilike.${q},summary.ilike.${q},content.ilike.${q}`)
        .limit(20);

      if (filters?.era) builder = builder.eq("era", filters.era);
      if (filters?.category) builder = builder.eq("category", filters.category);

      const { data } = await builder;
      return data ?? [];
    };

    const townQuery = async (): Promise<Town[]> => {
      if (searchType && searchType !== "town") return [];
      const { data } = await supabase
        .from("towns")
        .select("id, name, summary, slug, state, lat, lng")
        .or(`name.ilike.${q},summary.ilike.${q}`)
        .limit(10);
      return data ?? [];
    };

    const tourQuery = async (): Promise<Tour[]> => {
      if (searchType && searchType !== "tour") return [];
      const { data } = await supabase
        .from("walking_tours")
        .select("id, title, description, slug, town_id, towns(name)")
        .or(`title.ilike.${q},description.ilike.${q}`)
        .limit(10);
      return data ?? [];
    };

    const elderQuery = async (): Promise<Elder[]> => {
      if (searchType && searchType !== "elder") return [];
      const { data } = await supabase
        .from("elders")
        .select("id, name, bio, town_id, towns(name)")
        .or(`name.ilike.${q},bio.ilike.${q}`)
        .limit(10);
      return data ?? [];
    };

    const [stories, towns, tours, elders] = await Promise.all([
      storyQuery(),
      townQuery(),
      tourQuery(),
      elderQuery(),
    ]);

    return {
      stories,
      towns,
      tours,
      elders,
      total: stories.length + towns.length + tours.length + elders.length,
    };
  } catch {
    return empty;
  }
}

export async function searchStoriesByTag(
  tag: string,
  limit = 20
): Promise<Story[]> {
  try {
    const supabase = await createServerSupabase();

    const { data, error } = await supabase
      .from("story_tags")
      .select(
        "stories(id, title, summary, slug, category, era, is_published, towns(name))"
      )
      .eq("tag", tag.toLowerCase().trim())
      .limit(limit);

    if (error || !data) return [];

    return data
      .map((row) => row.stories)
      .filter(
        (story): story is Story =>
          story !== null &&
          typeof story === "object" &&
          (story as Record<string, unknown>).is_published === true
      );
  } catch {
    return [];
  }
}

export async function getSearchSuggestions(
  query: string
): Promise<{ stories: string[]; towns: string[] }> {
  const empty = { stories: [], towns: [] };

  if (!query || query.trim().length < 1) return empty;

  try {
    const supabase = await createServerSupabase();
    const prefix = `${query.trim()}%`;

    const [storiesRes, townsRes] = await Promise.all([
      supabase
        .from("stories")
        .select("title")
        .ilike("title", prefix)
        .eq("is_published", true)
        .limit(5),
      supabase.from("towns").select("name").ilike("name", prefix).limit(5),
    ]);

    return {
      stories: (storiesRes(data as any[]) ?? []).map((s) => s.title as string),
      towns: (townsRes(data as any[]) ?? []).map((t) => t.name as string),
    };
  } catch {
    return empty;
  }
}
