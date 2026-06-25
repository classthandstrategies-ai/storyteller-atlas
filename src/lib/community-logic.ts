import type { ReactionType } from "./theme";

// ── Vote constants ──────────────────────────────────────────────────

/** The two legal vote values for story verifications. */
export const VALID_VOTES = ["confirm", "dispute"] as const;
export type Vote = (typeof VALID_VOTES)[number];

/** Type-safe runtime check for vote values. */
export function isValidVote(value: string): value is Vote {
  return VALID_VOTES.includes(value as Vote);
}

// ── Reaction-type constants ─────────────────────────────────────────

/**
 * The five legal reaction types, sourced from the canonical
 * `ReactionType` union in `src/lib/theme.ts`.
 */
export const VALID_REACTION_TYPES: readonly ReactionType[] = [
  "diya",
  "temple",
  "sword",
  "scroll",
  "namaste",
] as const;

/** Type-safe runtime check for reaction-type values. */
export function isValidReactionType(value: string): value is ReactionType {
  return VALID_REACTION_TYPES.includes(value as ReactionType);
}

// ── Verification tallying ───────────────────────────────────────────

export interface VerificationRow {
  vote: string;
}

export interface VerificationCounts {
  confirms: number;
  disputes: number;
  total: number;
}

/**
 * Pure tally of verification votes.
 *
 * Mirrors the logic originally inline in `getVerifications`.
 */
export function computeVerificationCounts(
  rows: readonly VerificationRow[],
): VerificationCounts {
  const confirms = rows.filter((r) => r.vote === "confirm").length;
  const disputes = rows.filter((r) => r.vote === "dispute").length;
  return { confirms, disputes, total: rows.length };
}

// ── Reaction grouping ───────────────────────────────────────────────

export interface ReactionRow {
  reaction_type: string;
}

/**
 * Group reaction rows into a count map keyed by reaction_type.
 *
 * Mirrors the logic originally inline in `getReactions`.
 */
export function groupReactions(
  rows: readonly ReactionRow[],
): Record<string, number> {
  const grouped: Record<string, number> = {};
  for (const r of rows) {
    grouped[r.reaction_type] = (grouped[r.reaction_type] || 0) + 1;
  }
  return grouped;
}

// ── Comment threading ───────────────────────────────────────────────

export interface CommentRow {
  id: string;
  parent_id?: string | null;
}

export interface ThreadedComment<T extends CommentRow> extends CommentRow {
  replies: ThreadedComment<T>[];
}

/**
 * Build a threaded (tree) structure from a flat array of comments.
 *
 * Comments with a `parent_id` matching another comment's `id` are nested
 * under `replies`.  Top-level comments are returned at the root.
 *
 * Mirrors the logic originally inline in `getComments`.
 */
export function threadComments<T extends CommentRow>(
  rows: readonly T[],
): ThreadedComment<T>[] {
  const byId: Record<string, ThreadedComment<T>> = {};
  for (const c of rows) {
    byId[c.id] = { ...c, replies: [] } as ThreadedComment<T>;
  }
  const topLevel: ThreadedComment<T>[] = [];
  for (const c of Object.values(byId)) {
    if (c.parent_id && byId[c.parent_id]) {
      byId[c.parent_id].replies.push(c);
    } else {
      topLevel.push(c);
    }
  }
  return topLevel;
}
