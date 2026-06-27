// @ts-nocheck
"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";

type StoryInsert = {
  title: string;
  summary?: string;
  content?: string;
  slug: string;
  category?: string;
  era?: string;
  town_id?: string;
  lat?: number;
  lng?: number;
  image_url?: string;
  author_id: string;
  is_published?: boolean;
  [key: string]: unknown;
};

type ActionResult<T> = { data: T | null; error: string | null };

export async function createStory(
  data: StoryInsert
): Promise<ActionResult<Record<string, unknown>>> {
  try {
    const supabase = await createServerSupabase();

    const { data: story, error } = await supabase
      .from("stories")
      .insert({
        ...data,
        is_published: data.is_published ?? false,
        view_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) return { data: null, error: error.message };

    revalidatePath("/stories");
    if (data.town_id) revalidatePath(`/towns/${data.town_id}`);

    return { data: story, error: null };
  } catch {
    return { data: null, error: "Failed to create story" };
  }
}

export async function updateStory(
  id: string,
  updates: Partial<StoryInsert>
): Promise<ActionResult<Record<string, unknown>>> {
  try {
    const supabase = await createServerSupabase();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return { data: null, error: "Unauthorized" };

    // Verify ownership before updating
    const { data: existing, error: fetchError } = await supabase
      .from("stories")
      .select("author_id, slug, town_id")
      .eq("id", id)
      .single();

    if (fetchError || !existing)
      return { data: null, error: "Story not found" };
    if (existing.author_id !== user.id)
      return { data: null, error: "Forbidden" };

    const { data: story, error } = await supabase
      .from("stories")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return { data: null, error: error.message };

    revalidatePath("/stories");
    revalidatePath(`/stories/${existing.slug}`);
    if (existing.town_id) revalidatePath(`/towns/${existing.town_id}`);

    return { data: story, error: null };
  } catch {
    return { data: null, error: "Failed to update story" };
  }
}

export async function publishStory(
  id: string
): Promise<ActionResult<Record<string, unknown>>> {
  try {
    const supabase = await createServerSupabase();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return { data: null, error: "Unauthorized" };

    const { data: existing, error: fetchError } = await supabase
      .from("stories")
      .select("author_id, slug")
      .eq("id", id)
      .single();

    if (fetchError || !existing)
      return { data: null, error: "Story not found" };
    if (existing.author_id !== user.id)
      return { data: null, error: "Forbidden" };

    const { data: story, error } = await supabase
      .from("stories")
      .update({
        is_published: true,
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return { data: null, error: error.message };

    revalidatePath("/stories");
    revalidatePath(`/stories/${existing.slug}`);

    return { data: story, error: null };
  } catch {
    return { data: null, error: "Failed to publish story" };
  }
}

export async function deleteStory(id: string): Promise<ActionResult<boolean>> {
  try {
    const supabase = await createServerSupabase();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return { data: null, error: "Unauthorized" };

    const { data: existing, error: fetchError } = await supabase
      .from("stories")
      .select("author_id, slug, town_id")
      .eq("id", id)
      .single();

    if (fetchError || !existing)
      return { data: null, error: "Story not found" };
    if (existing.author_id !== user.id)
      return { data: null, error: "Forbidden" };

    // Soft delete: unpublish + stamp deleted_at
    const { error } = await supabase
      .from("stories")
      .update({
        is_published: false,
        deleted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) return { data: null, error: error.message };

    revalidatePath("/stories");
    revalidatePath(`/stories/${existing.slug}`);
    if (existing.town_id) revalidatePath(`/towns/${existing.town_id}`);

    return { data: true, error: null };
  } catch {
    return { data: null, error: "Failed to delete story" };
  }
}

export async function incrementViewCount(slug: string): Promise<void> {
  try {
    const supabase = await createServerSupabase();

    // Prefer atomic RPC; fall back to manual read-increment-write
    const { error: rpcError } = await supabase.rpc("increment_story_views", {
      story_slug: slug,
    });

    if (rpcError) {
      const { data: story } = await supabase
        .from("stories")
        .select("id, view_count")
        .eq("slug", slug)
        .single();

      if (story) {
        await supabase
          .from("stories")
          .update({ view_count: (story.view_count ?? 0) + 1 })
          .eq("id", story.id);
      }
    }
  } catch {
    // View count failures are non-critical; swallow silently
  }
}

// Admin actions
export async function approveStory(id: string): Promise<void> {
  try {
    const supabase = await createServerSupabase();
    await (supabase as any)
      .from("stories")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    revalidatePath("/admin/stories");
    revalidatePath("/");
  } catch {
    /* ignore */
  }
}

export async function rejectStory(id: string): Promise<void> {
  try {
    const supabase = await createServerSupabase();
    await (supabase as any)
      .from("stories")
      .update({ status: "rejected", updated_at: new Date().toISOString() })
      .eq("id", id);
    revalidatePath("/admin/stories");
  } catch {
    /* ignore */
  }
}

export async function featureStory(id: string): Promise<void> {
  try {
    const supabase = await createServerSupabase();
    await (supabase as any)
      .from("stories")
      .update({ status: "featured", updated_at: new Date().toISOString() })
      .eq("id", id);
    revalidatePath("/admin/stories");
    revalidatePath("/");
  } catch {
    /* ignore */
  }
}

export async function getStoryBySlug(
  slug: string
): Promise<Record<string, unknown> | null> {
  try {
    const supabase = await createServerSupabase();

    const { data, error } = await supabase
      .from("stories")
      .select(
        `
        *,
        profiles:author_id (
          id,
          display_name,
          avatar_url,
          bio
        ),
        towns (
          id,
          name,
          slug,
          state,
          lat,
          lng
        ),
        story_tags (
          tag
        ),
        story_reactions (count),
        story_verifications (count)
      `
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .is("deleted_at", null)
      .single();

    if (error || !data) return null;

    return data as Record<string, unknown>;
  } catch {
    return null;
  }
}
