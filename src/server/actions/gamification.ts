// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import {
  computeHeritageScore,
  type ContributionCounts,
} from "@/lib/heritage-score";

export async function getHeritageScore(userId: string) {
  const supabase = await createServerSupabase();

  const [
    { count: stories },
    { count: featuredStories },
    { count: tours },
    { count: verifications },
    { count: corrections },
    { count: comments },
    { count: elders },
    { count: oralHistories },
  ] = await Promise.all([
    supabase
      .from("stories")
      .select("*", { count: "exact", head: true })
      .eq("author_id", userId),
    supabase
      .from("stories")
      .select("*", { count: "exact", head: true })
      .eq("author_id", userId)
      .eq("is_featured", true),
    supabase
      .from("walking_tours")
      .select("*", { count: "exact", head: true })
      .eq("author_id", userId),
    supabase
      .from("story_verifications")
      .select("*", { count: "exact", head: true })
      .eq("voter_id", userId),
    supabase
      .from("story_corrections")
      .select("*", { count: "exact", head: true })
      .eq("submitted_by", userId),
    supabase
      .from("story_comments")
      .select("*", { count: "exact", head: true })
      .eq("author_id", userId),
    supabase
      .from("elders")
      .select("*", { count: "exact", head: true })
      .eq("added_by", userId),
    supabase
      .from("oral_histories")
      .select("*", { count: "exact", head: true })
      .eq("interviewer_id", userId),
  ]);

  const counts: ContributionCounts = {
    stories: stories ?? 0,
    featuredStories: featuredStories ?? 0,
    tours: tours ?? 0,
    verifications: verifications ?? 0,
    corrections: corrections ?? 0,
    comments: comments ?? 0,
    elders: elders ?? 0,
    oralHistories: oralHistories ?? 0,
  };

  const score = computeHeritageScore(counts);

  return { score, breakdown: counts };
}

export async function checkAndAwardBadges(userId: string) {
  const supabase = await createServerSupabase();
  const { score } = await getHeritageScore(userId);

  const { data: allBadges } = await supabase.from("badges").select("*");
  const { data: existingUserBadges } = await supabase
    .from("user_badges")
    .select("badge_id")
    .eq("user_id", userId);

  const existingBadgeIds = new Set(
    (existingUserBadges || []).map((b) => b.badge_id)
  );
  const newlyEarned: any[] = [];

  for (const badge of allBadges || []) {
    if (existingBadgeIds.has(badge.id)) continue;

    let earned = false;
    const criteria = badge.criteria || {};

    if (criteria.min_score !== undefined && score >= criteria.min_score)
      earned = true;
    if (criteria.stories_count !== undefined) {
      const { count } = await supabase
        .from("stories")
        .select("*", { count: "exact", head: true })
        .eq("author_id", userId);
      if ((count ?? 0) >= criteria.stories_count) earned = true;
    }
    if (criteria.verifications_count !== undefined) {
      const { count } = await supabase
        .from("story_verifications")
        .select("*", { count: "exact", head: true })
        .eq("voter_id", userId);
      if ((count ?? 0) >= criteria.verifications_count) earned = true;
    }

    if (earned) {
      const { data: newBadge } = await supabase
        .from("user_badges")
        .insert({
          user_id: userId,
          badge_id: badge.id,
          earned_at: new Date().toISOString(),
        })
        .select("*, badge:badges(*)")
        .single();
      if (newBadge) newlyEarned.push(newBadge);
    }
  }

  // Update heritage_score in profiles
  await supabase
    .from("profiles")
    .update({ heritage_score: score })
    .eq("id", userId);

  return { newlyEarned, score };
}

export async function getUserBadges(userId: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("user_badges")
    .select("*, badge:badges(*)")
    .eq("user_id", userId)
    .order("earned_at", { ascending: false });

  if (error) return { badges: null, error };
  return { badges: data, error: null };
}

export async function getChallenges(userId?: string) {
  const supabase = await createServerSupabase();
  const now = new Date().toISOString();

  const { data: challenges, error } = await supabase
    .from("challenges")
    .select("*")
    .lte("start_date", now)
    .gte("end_date", now)
    .order("end_date", { ascending: true });

  if (error) return { challenges: null, error };

  if (!userId) return { challenges, error: null };

  const { data: participations } = await supabase
    .from("challenge_participants")
    .select("*")
    .eq("user_id", userId)
    .in(
      "challenge_id",
      (challenges || []).map((c) => c.id)
    );

  const progressMap: Record<string, any> = {};
  for (const p of participations || []) {
    progressMap[p.challenge_id] = p;
  }

  const challengesWithProgress = (challenges || []).map((c) => ({
    ...c,
    userProgress: progressMap[c.id] ?? null,
  }));

  return { challenges: challengesWithProgress, error: null };
}

export async function joinChallenge(challengeId: string, userId: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("challenge_participants")
    .insert({
      challenge_id: challengeId,
      user_id: userId,
      joined_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return { participant: null, error };
  return { participant: data, error: null };
}

export async function getLeaderboard(limit = 50) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, heritage_score, location")
    .order("heritage_score", { ascending: false })
    .limit(limit);

  if (error) return { leaderboard: null, error };
  return { leaderboard: data, error: null };
}
