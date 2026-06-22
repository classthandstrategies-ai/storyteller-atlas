// Pure ranking core for auto-corroboration (no IO — unit-testable).
// The server action in src/server/actions/corroboration.ts does the Supabase
// fetching, groups candidate rows by the basis on which they corroborate
// (dynasty > tag > era, in priority order), and hands them here. This module
// owns the *decision*: which candidates count as independent corroboration,
// and in what order.

export type Corroboration = {
  id: string;
  title: string;
  slug: string;
  town_name: string | null;
  basis: string; // why it corroborates, e.g. "the Namgyal dynasty"
  sourceCount: number;
};

export type CorroborationGroup = { rows: any[]; basis: string };
export type CorroborationContext = { storyId: string; townId?: string | null };

/**
 * From candidate groups (in priority order), return independent corroborations:
 *  - documented only (facts corroborate facts; legends never do)
 *  - itself sourced (≥1 source)
 *  - cross-town (same-town stories aren't independent)
 *  - deduped, first/strongest basis wins
 *  - in discovery order, capped at `limit`.
 */
export function rankCorroborations(
  groups: CorroborationGroup[],
  ctx: CorroborationContext,
  limit = 4,
): Corroboration[] {
  const found = new Map<string, Corroboration>();
  const order: string[] = [];

  for (const group of groups) {
    for (const s of group.rows ?? []) {
      if (!s || s.id === ctx.storyId) continue;
      if (s.story_type !== "documented") continue; // facts corroborate facts
      if (ctx.townId && s.town_id === ctx.townId) continue; // independent = cross-town
      const sources = Array.isArray(s.sources) ? s.sources : [];
      if (sources.length === 0) continue; // must itself be sourced
      if (found.has(s.id)) continue; // first basis wins
      found.set(s.id, {
        id: s.id,
        title: s.title,
        slug: s.slug,
        town_name: s.towns?.name ?? null,
        basis: group.basis,
        sourceCount: sources.length,
      });
      order.push(s.id);
    }
  }

  return order.slice(0, limit).map((id) => found.get(id)!);
}
