// @ts-nocheck
"use server"

import { createServerSupabase } from "@/lib/supabase/server"

// ── Connected Stories ────────────────────────────────────────────
// Turn isolated articles into a web of meaning by computing cross-town
// connections from data that already exists — no schema migration:
//   1. Shared dynasty  (story → town → town_dynasties → dynasty)  [strongest]
//   2. Shared tag      (story_tags)
//   3. Shared era + category                                       [ambient]
// Every connection carries the REASON it connects, which is the whole point.

export type Connection = {
  id: string
  title: string
  slug: string
  summary: string | null
  era: string | null
  category: string | null
  story_type: string | null
  header_image_url: string | null
  town_name: string | null
  reason: string        // human-readable "why" — e.g. "Through the Chola dynasty"
  kind: "dynasty" | "tag" | "theme"
  weight: number        // ranking strength
}

const KIND_WEIGHT = { dynasty: 100, tag: 50, theme: 20 } as const

export async function getConnectedStories(
  storyId: string,
  opts?: { townId?: string | null; era?: string | null; category?: string | null; limit?: number },
): Promise<Connection[]> {
  const limit = opts?.limit ?? 6
  try {
    const supabase = await createServerSupabase()
    const found = new Map<string, Connection>() // dedupe by story id, keep strongest

    const consider = (rows: any[], kind: Connection["kind"], reason: string) => {
      for (const s of rows ?? []) {
        if (!s || s.id === storyId) continue
        // "Connected across the Atlas" is strictly cross-town — same-town
        // stories belong to the "More from this town" section instead.
        if (opts?.townId && s.town_id === opts.townId) continue
        const town_name = s.towns?.name ?? null
        const weight = KIND_WEIGHT[kind]
        const prev = found.get(s.id)
        if (prev && prev.weight >= weight) continue
        found.set(s.id, {
          id: s.id, title: s.title, slug: s.slug, summary: s.summary ?? null,
          era: s.era ?? null, category: s.category ?? null, story_type: s.story_type ?? null,
          header_image_url: s.header_image_url ?? null, town_name,
          reason, kind, weight,
        })
      }
    }

    const SEL = "id, title, slug, summary, era, category, story_type, header_image_url, town_id, towns(name)"

    // 1 ── Shared dynasty (via this story's town → dynasties → other towns → their stories)
    if (opts?.townId) {
      const { data: tds } = await supabase
        .from("town_dynasties")
        .select("dynasty_id, dynasties(name)")
        .eq("town_id", opts.townId)

      for (const td of tds ?? []) {
        const dynastyName = td.dynasties?.name
        const { data: sibTowns } = await supabase
          .from("town_dynasties")
          .select("town_id")
          .eq("dynasty_id", td.dynasty_id)
        const townIds = (sibTowns ?? []).map((r: any) => r.town_id).filter((t: string) => t !== opts.townId)
        if (townIds.length === 0) continue

        const { data: rows } = await supabase
          .from("stories")
          .select(SEL)
          .in("town_id", townIds)
          .eq("status", "published")
          .neq("id", storyId)
          .limit(8)
        consider(rows, "dynasty", dynastyName ? `Through the ${dynastyName} dynasty` : "Through a shared dynasty")
      }
    }

    // 2 ── Shared tags
    const { data: myTags } = await supabase.from("story_tags").select("tag").eq("story_id", storyId)
    const tags = (myTags ?? []).map((t: any) => t.tag).filter(Boolean)
    for (const tag of tags.slice(0, 6)) {
      const { data: tagRows } = await supabase
        .from("story_tags")
        .select("story_id")
        .eq("tag", tag)
        .neq("story_id", storyId)
        .limit(8)
      const ids = (tagRows ?? []).map((r: any) => r.story_id)
      if (ids.length === 0) continue
      const { data: rows } = await supabase
        .from("stories").select(SEL).in("id", ids).eq("status", "published").limit(8)
      consider(rows, "tag", `Shares the theme “${tag}”`)
    }

    // 3 ── Same era + category (ambient backfill, only if we're thin)
    if (found.size < limit && opts?.era && opts?.category) {
      const { data: rows } = await supabase
        .from("stories")
        .select(SEL)
        .eq("era", opts.era)
        .eq("category", opts.category)
        .eq("status", "published")
        .neq("id", storyId)
        .limit(8)
      consider(rows, "theme", "Same era and theme")
    }

    return Array.from(found.values())
      .sort((a, b) => b.weight - a.weight)
      .slice(0, limit)
  } catch {
    return []
  }
}
