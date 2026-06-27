// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import {
  rankConnections,
  type Connection,
  type ConnectionGroup,
} from "@/lib/connections-rank";

// ── Connected Stories ────────────────────────────────────────────
// Turn isolated articles into a web of meaning by computing cross-town
// connections from data that already exists — no schema migration:
//   1. Shared dynasty  (story → town → town_dynasties → dynasty)  [strongest]
//   2. Shared tag      (story_tags)
//   3. Shared era + category                                       [ambient]
// Every connection carries the REASON it connects, which is the whole point.
//
// This file does the IO — fetching candidate rows and grouping them by the
// reason/kind on which they connect — then delegates the *decision*
// (dedup-to-strongest, weight ordering) to the pure, unit-tested
// rankConnections() in src/lib/connections-rank.ts.

export type { Connection }; // re-exported for existing imports (e.g. ConnectionCard)

const SEL =
  "id, title, slug, summary, era, category, story_type, header_image_url, town_id, towns(name)";

export async function getConnectedStories(
  storyId: string,
  opts?: {
    townId?: string | null;
    era?: string | null;
    category?: string | null;
    limit?: number;
  }
): Promise<Connection[]> {
  const limit = opts?.limit ?? 6;
  try {
    const supabase = await createServerSupabase();
    const ctx = { storyId, townId: opts?.townId };
    const groups: ConnectionGroup[] = [];

    // 1 ── Shared dynasty (via this story's town → dynasties → other towns → their stories)
    if (opts?.townId) {
      const { data: tds } = await supabase
        .from("town_dynasties")
        .select("dynasty_id, dynasties(name)")
        .eq("town_id", opts.townId);

      for (const td of tds ?? []) {
        const dynastyName = td.dynasties?.name;
        const { data: sibTowns } = await supabase
          .from("town_dynasties")
          .select("town_id")
          .eq("dynasty_id", td.dynasty_id);
        const townIds = (sibTowns ?? [])
          .map((r: any) => r.town_id)
          .filter((t: string) => t !== opts.townId);
        if (townIds.length === 0) continue;

        const { data: rows } = await supabase
          .from("stories")
          .select(SEL)
          .in("town_id", townIds)
          .eq("status", "published")
          .neq("id", storyId)
          .limit(8);
        groups.push({
          rows: rows ?? [],
          kind: "dynasty",
          reason: dynastyName
            ? `Through the ${dynastyName} dynasty`
            : "Through a shared dynasty",
        });
      }
    }

    // 2 ── Shared tags
    const { data: myTags } = await supabase
      .from("story_tags")
      .select("tag")
      .eq("story_id", storyId);
    const tags = (myTags ?? []).map((t: any) => t.tag).filter(Boolean);
    for (const tag of tags.slice(0, 6)) {
      const { data: tagRows } = await supabase
        .from("story_tags")
        .select("story_id")
        .eq("tag", tag)
        .neq("story_id", storyId)
        .limit(8);
      const ids = (tagRows ?? []).map((r: any) => r.story_id);
      if (ids.length === 0) continue;
      const { data: rows } = await supabase
        .from("stories")
        .select(SEL)
        .in("id", ids)
        .eq("status", "published")
        .limit(8);
      groups.push({
        rows: rows ?? [],
        kind: "tag",
        reason: `Shares the theme “${tag}”`,
      });
    }

    let result = rankConnections(groups, ctx, limit);

    // 3 ── Same era + category (ambient backfill, only fetched if we're still thin)
    if (result.length < limit && opts?.era && opts?.category) {
      const { data: rows } = await supabase
        .from("stories")
        .select(SEL)
        .eq("era", opts.era)
        .eq("category", opts.category)
        .eq("status", "published")
        .neq("id", storyId)
        .limit(8);
      groups.push({
        rows: rows ?? [],
        kind: "theme",
        reason: "Same era and theme",
      });
      result = rankConnections(groups, ctx, limit);
    }

    return result;
  } catch {
    return [];
  }
}
