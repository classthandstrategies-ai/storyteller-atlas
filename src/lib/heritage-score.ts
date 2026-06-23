// ── Heritage Score — the "Heritage Ledger" ──────────────────────────
// Pure, deterministic scoring logic for the Storyteller Atlas gamification
// system. The server action in src/server/actions/gamification.ts does the
// Supabase counting, then hands the raw contribution counts here.
//
// This module owns:
//   - point values per contribution type
//   - total heritage-score computation
//   - role thresholds (explorer → storyteller → curator → guardian)
//   - progress-toward-next-role math
//
// All functions are sync and unit-testable with zero dependencies.

import type { AppRole } from "@/lib/theme";

// ── Contribution point values ──────────────────────────────────────
// Each contribution type carries a fixed point value reflecting its
// relative weight in heritage stewardship.
export const CONTRIBUTION_POINTS = {
  stories: 10,
  featuredStories: 20,
  tours: 8,
  verifications: 1,
  corrections: 5,
  comments: 2,
  elders: 5,
  oralHistories: 5,
} as const;

export type ContributionCounts = {
  stories: number;
  featuredStories: number;
  tours: number;
  verifications: number;
  corrections: number;
  comments: number;
  elders: number;
  oralHistories: number;
};

// ── Role thresholds ────────────────────────────────────────────────
// Ordered from lowest to highest; each role's threshold is the
// MINIMUM score required to hold that role.
export const ROLE_THRESHOLDS: Record<AppRole, number> = {
  explorer: 0,
  storyteller: 50,
  curator: 150,
  guardian: 300,
} as const;

// Role ladder in ascending order for iteration.
export const ROLE_LADDER: AppRole[] = [
  "explorer",
  "storyteller",
  "curator",
  "guardian",
] as const;

// ── Score computation ──────────────────────────────────────────────

/**
 * Compute total heritage score from raw contribution counts.
 * Pure weighted sum — no side effects, no async.
 */
export function computeHeritageScore(counts: ContributionCounts): number {
  return (
    (counts.stories ?? 0) * CONTRIBUTION_POINTS.stories +
    (counts.featuredStories ?? 0) * CONTRIBUTION_POINTS.featuredStories +
    (counts.tours ?? 0) * CONTRIBUTION_POINTS.tours +
    (counts.verifications ?? 0) * CONTRIBUTION_POINTS.verifications +
    (counts.corrections ?? 0) * CONTRIBUTION_POINTS.corrections +
    (counts.comments ?? 0) * CONTRIBUTION_POINTS.comments +
    (counts.elders ?? 0) * CONTRIBUTION_POINTS.elders +
    (counts.oralHistories ?? 0) * CONTRIBUTION_POINTS.oralHistories
  );
}

// ── Role computation ───────────────────────────────────────────────

/**
 * Determine the current AppRole for a given total score.
 * Walks the role ladder from high to low and returns the first
 * role whose threshold the score meets or exceeds.
 */
export function roleForScore(score: number): AppRole {
  for (let i = ROLE_LADDER.length - 1; i >= 0; i--) {
    const role = ROLE_LADDER[i];
    if (score >= ROLE_THRESHOLDS[role]) return role;
  }
  return "explorer";
}

/**
 * Compute progress toward the *next* role in the ladder.
 * Returns { currentRole, nextRole, currentThreshold, nextThreshold, progress: 0..1, pointsToNext }.
 * When at the highest role, nextRole is null and progress is 1.
 */
export function progressToNextRole(score: number): {
  currentRole: AppRole;
  nextRole: AppRole | null;
  currentThreshold: number;
  nextThreshold: number | null;
  progress: number; // 0..1
  pointsToNext: number;
} {
  const currentRole = roleForScore(score);
  const currentIdx = ROLE_LADDER.indexOf(currentRole);

  if (currentIdx >= ROLE_LADDER.length - 1) {
    // Already at the highest role — no next role.
    return {
      currentRole,
      nextRole: null,
      currentThreshold: ROLE_THRESHOLDS[currentRole],
      nextThreshold: null,
      progress: 1,
      pointsToNext: 0,
    };
  }

  const nextRole = ROLE_LADDER[currentIdx + 1];
  const currentThreshold = ROLE_THRESHOLDS[currentRole];
  const nextThreshold = ROLE_THRESHOLDS[nextRole];

  const range = nextThreshold - currentThreshold;
  const traveled = score - currentThreshold;
  const progress = range > 0 ? Math.min(1, Math.max(0, traveled / range)) : 1;
  const pointsToNext = Math.max(0, nextThreshold - score);

  return {
    currentRole,
    nextRole,
    currentThreshold,
    nextThreshold,
    progress,
    pointsToNext,
  };
}
