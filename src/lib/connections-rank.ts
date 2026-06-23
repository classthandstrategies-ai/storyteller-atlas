// Pure ranking core for connected stories (no IO — unit-testable).
// The server action in src/server/actions/connections.ts does the Supabase
// fetching, groups candidate rows by the basis on which they connect
// (dynasty > tag > theme, in priority order), and hands them here. This module
// owns the *decision*: how candidates are turned into Connections, deduped to
// the strongest reason per story, and ordered by ranking weight.

export type Connection = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  era: string | null;
  category: string | null;
  story_type: string | null;
  header_image_url: string | null;
  town_name: string | null;
  reason: string; // human-readable "why" — e.g. "Through the Chola dynasty"
  kind: "dynasty" | "tag" | "theme";
  weight: number; // ranking strength
};

export type ConnectionGroup = {
  rows: any[];
  kind: Connection["kind"];
  reason: string;
};

export type ConnectionContext = { storyId: string; townId?: string | null };

// Ranking strengths: a shared dynasty is the strongest signal, a shared tag
// next, and a shared era+theme is ambient.
export const KIND_WEIGHT = { dynasty: 100, tag: 50, theme: 20 } as const;

/**
 * From candidate groups (in priority order), build the connected-stories list:
 *  - skip the story itself and same-town stories (cross-town only)
 *  - turn each row into a Connection carrying its group's reason/kind/weight
 *  - dedupe by story id, keeping the strongest connection (replace only if the
 *    new weight is strictly greater; on a tie the first one seen wins)
 *  - sort by weight descending and cap at `limit`.
 */
export function rankConnections(
  groups: ConnectionGroup[],
  ctx: ConnectionContext,
  limit = 6,
): Connection[] {
  const found = new Map<string, Connection>(); // dedupe by story id, keep strongest

  for (const group of groups) {
    const weight = KIND_WEIGHT[group.kind];
    for (const s of group.rows ?? []) {
      if (!s || s.id === ctx.storyId) continue;
      // "Connected across the Atlas" is strictly cross-town — same-town
      // stories belong to the "More from this town" section instead.
      if (ctx.townId && s.town_id === ctx.townId) continue;
      const prev = found.get(s.id);
      if (prev && prev.weight >= weight) continue;
      found.set(s.id, {
        id: s.id,
        title: s.title,
        slug: s.slug,
        summary: s.summary ?? null,
        era: s.era ?? null,
        category: s.category ?? null,
        story_type: s.story_type ?? null,
        header_image_url: s.header_image_url ?? null,
        town_name: s.towns?.name ?? null,
        reason: group.reason,
        kind: group.kind,
        weight,
      });
    }
  }

  return Array.from(found.values())
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit);
}
