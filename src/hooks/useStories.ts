// @ts-nocheck
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { createStory } from "@/server/actions/stories";

interface StoriesFilters {
  townId?: string;
  stateId?: string;
  category?: string;
  authorId?: string;
  isFeatured?: boolean;
  search?: string;
}

export function useStories(filters?: StoriesFilters) {
  return useQuery({
    queryKey: ["stories", filters],
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from("stories")
        .select(
          `
          *,
          towns(name),
          author:profiles!author_id(full_name, avatar_url),
          story_tags(tag)
        `
        )
        .order("created_at", { ascending: false });

      if (filters?.townId) query = query.eq("town_id", filters.townId);
      if (filters?.stateId) {
        query = query.eq("towns.state_id", filters.stateId);
      }
      if (filters?.category) query = query.eq("category", filters.category);
      if (filters?.authorId) query = query.eq("author_id", filters.authorId);
      if (filters?.isFeatured !== undefined)
        query = query.eq("is_featured", filters.isFeatured);
      if (filters?.search) query = query.ilike("title", `%${filters.search}%`);

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useStory(slug: string) {
  return useQuery({
    queryKey: ["story", slug],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("stories")
        .select(
          `
          *,
          towns(name, states(name)),
          author:profiles!author_id(full_name, avatar_url),
          story_tags(tag),
          story_verifications(vote),
          story_reactions(reaction_type)
        `
        )
        .eq("slug", slug)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
}

export function useCreateStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof createStory>[0]) => createStory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
    },
  });
}
