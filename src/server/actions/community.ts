// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { computeVerificationCounts } from "@/lib/community-logic";

export async function submitVerification(
  storyId: string,
  vote: "confirm" | "dispute",
  reason?: string
) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data, error } = await supabase
    .from("story_verifications")
    .insert({ story_id: storyId, voter_id: user.id, vote, reason })
    .select()
    .single();

  if (error) return { verification: null, error };
  revalidatePath(`/stories/${storyId}`);
  return { verification: data, error: null };
}

export async function submitCorrection(
  storyId: string,
  fieldName: string,
  correctionText: string
) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data, error } = await supabase
    .from("story_corrections")
    .insert({
      story_id: storyId,
      submitted_by: user.id,
      field_name: fieldName,
      correction_text: correctionText,
    })
    .select()
    .single();

  if (error) return { correction: null, error };
  revalidatePath(`/stories/${storyId}`);
  return { correction: data, error: null };
}

export async function submitEnhancement(storyId: string, content: string) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data, error } = await supabase
    .from("story_enhancements")
    .insert({ story_id: storyId, submitted_by: user.id, content })
    .select()
    .single();

  if (error) return { enhancement: null, error };
  revalidatePath(`/stories/${storyId}`);
  return { enhancement: data, error: null };
}

export async function getVerifications(storyId: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("story_verifications")
    .select("*, voter:profiles!voter_id(full_name, avatar_url)")
    .eq("story_id", storyId)
    .order("created_at", { ascending: false });

  if (error) return { verifications: null, counts: null, error };

  const counts = computeVerificationCounts(data || []);

  return {
    verifications: data,
    counts,
    error: null,
  };
}

export async function addReaction(storyId: string, reactionType: string) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data: existing } = await supabase
    .from("story_reactions")
    .select("id")
    .eq("story_id", storyId)
    .eq("user_id", user.id)
    .eq("reaction_type", reactionType)
    .single();

  if (existing) {
    const { error } = await supabase
      .from("story_reactions")
      .delete()
      .eq("id", existing.id);
    if (error) return { toggled: false, error };
    return { toggled: false, removed: true, error: null };
  }

  const { error } = await supabase
    .from("story_reactions")
    .upsert(
      { story_id: storyId, user_id: user.id, reaction_type: reactionType },
      { onConflict: "story_id,user_id,reaction_type" }
    );

  if (error) return { toggled: false, error };
  revalidatePath(`/stories/${storyId}`);
  return { toggled: true, removed: false, error: null };
}

export async function getReactions(storyId: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("story_reactions")
    .select("reaction_type")
    .eq("story_id", storyId);

  if (error) return { reactions: null, error };

  const grouped: Record<string, number> = {};
  for (const r of data || []) {
    grouped[r.reaction_type] = (grouped[r.reaction_type] || 0) + 1;
  }
  return { reactions: grouped, error: null };
}

export async function postComment(
  storyId: string,
  content: string,
  parentId?: string
) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthenticated" };

  const { data, error } = await supabase
    .from("story_comments")
    .insert({
      story_id: storyId,
      author_id: user.id,
      content,
      parent_id: parentId ?? null,
    })
    .select()
    .single();

  if (error) return { comment: null, error };
  revalidatePath(`/stories/${storyId}`);
  return { comment: data, error: null };
}

export async function getComments(storyId: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("story_comments")
    .select("*, author:profiles!author_id(full_name, avatar_url)")
    .eq("story_id", storyId)
    .order("created_at", { ascending: true });

  if (error) return { comments: null, error };

  const topLevel: any[] = [];
  const byId: Record<string, any> = {};
  for (const c of data || []) {
    byId[c.id] = { ...c, replies: [] };
  }
  for (const c of Object.values(byId)) {
    if (c.parent_id && byId[c.parent_id]) {
      byId[c.parent_id].replies.push(c);
    } else {
      topLevel.push(c);
    }
  }

  return { comments: topLevel, error: null };
}
