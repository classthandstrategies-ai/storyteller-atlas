// @ts-nocheck
"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { eraMeta } from "@/lib/theme";
import {
  rankCorroborations,
  type Corroboration,
  type CorroborationGroup,
} from "@/lib/corroboration-rank";

// ── Auto-corroboration ───────────────────────────────────────────
// Detect independent supporting evidence already in the archive: OTHER
// documented, *sourced* stories from OTHER towns that share a strong
// historical signal (a dynasty, a tag, an era). This file does the IO —
// fetching candidate rows and grouping them by basis in priority order —
// then delegates the *decision* (filter/dedup/order) to the pure, unit-tested
// rankCorroborations() in src/lib/corroboration-rank.ts.
// The COUNT feeds the provenance score (src/lib/provenance.ts); the list is
// surfaced on the story page and over the Ground-Truth API.

export type { Corroboration }; // re-exported for existing imports

const SEL =
  "id, title, slug, era, category, story_type, town_id, sources, towns(name)";

export async function getCorroborations(
  storyId: string,
  opts?: {
    townId?: string | null;
    era?: string | null;
    category?: string | null;
    limit?: number;
  }
): Promise<Corroboration[]> {
  const limit = opts?.limit ?? 4;
  try {
    const supabase = await createServerSupabase();
    const ctx = { storyId, townId: opts?.townId };
    const groups: CorroborationGroup[] = [];

    // 1 ── shared dynasty (strongest): this town's dynasties → sibling towns → their stories
    if (opts?.townId) {
      const { data: tds } = await supabase
        .from("town_dynasties")
        .select("dynasty_id, dynasties(name)")
        .eq("town_id", opts.townId);
      for (const td of tds ?? []) {
        const dynastyName = td.dynasties?.name;
        const { data: sib } = await supabase
          .from("town_dynasties")
          .select("town_id")
          .eq("dynasty_id", td.dynasty_id);
        const townIds = (sib ?? [])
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
          basis: dynastyName
            ? `the ${dynastyName} dynasty`
            : "a shared dynasty",
        });
      }
    }

    // 2 ── shared tags
    const { data: myTags } = await supabase
      .from("story_tags")
      .select("tag")
      .eq("story_id", storyId);
    for (const tag of (myTags ?? [])
      .map((t: any) => t.tag)
      .filter(Boolean)
      .slice(0, 6)) {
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
      groups.push({ rows: rows ?? [], basis: `the theme “${tag}”` });
    }

    let result = rankCorroborations(groups, ctx, limit);

    // 3 ── same era + category (ambient backfill, only fetched if still thin)
    if (result.length < limit && opts?.era && opts?.category) {
      const { data: rows } = await supabase
        .from("stories")
        .select(SEL)
        .eq("era", opts.era)
        .eq("category", opts.category)
        .eq("status", "published")
        .neq("id", storyId)
        .limit(8);
      const eraLabel = (eraMeta as any)[opts.era]?.label ?? opts.era;
      groups.push({ rows: rows ?? [], basis: `the ${eraLabel} period` });
      result = rankCorroborations(groups, ctx, limit);
    }

    return result;
  } catch {
    return [];
  }
}
