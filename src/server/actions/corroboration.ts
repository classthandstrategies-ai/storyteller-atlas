// @ts-nocheck
"use server"

import { createServerSupabase } from "@/lib/supabase/server"
import { eraMeta } from "@/lib/theme"

// ── Auto-corroboration ───────────────────────────────────────────
// Detect independent supporting evidence already in the archive: OTHER
// documented, *sourced* stories from OTHER towns that share a strong
// historical signal (a dynasty, a tag, an era). Legends never corroborate
// facts, and same-town stories aren't "independent" — so both are excluded.
// The COUNT feeds the provenance score (see src/lib/provenance.ts); the list
// is surfaced on the story page and over the Ground-Truth API.

export type Corroboration = {
  id: string
  title: string
  slug: string
  town_name: string | null
  basis: string // why it corroborates, e.g. "the Namgyal dynasty"
  sourceCount: number
}

const SEL = "id, title, slug, era, category, story_type, town_id, sources, towns(name)"

export async function getCorroborations(
  storyId: string,
  opts?: { townId?: string | null; era?: string | null; category?: string | null; limit?: number },
): Promise<Corroboration[]> {
  const limit = opts?.limit ?? 4
  try {
    const supabase = await createServerSupabase()
    const found = new Map<string, Corroboration>()
    const order: string[] = [] // discovery order: dynasty > tag > era

    const consider = (rows: any[], basis: string) => {
      for (const s of rows ?? []) {
        if (!s || s.id === storyId) continue
        if (s.story_type !== "documented") continue // facts corroborate facts
        if (opts?.townId && s.town_id === opts.townId) continue // independent = cross-town
        const sources = Array.isArray(s.sources) ? s.sources : []
        if (sources.length === 0) continue // must itself be sourced
        if (found.has(s.id)) continue
        found.set(s.id, {
          id: s.id,
          title: s.title,
          slug: s.slug,
          town_name: s.towns?.name ?? null,
          basis,
          sourceCount: sources.length,
        })
        order.push(s.id)
      }
    }

    // 1 ── shared dynasty (strongest): this town's dynasties → sibling towns → their stories
    if (opts?.townId) {
      const { data: tds } = await supabase
        .from("town_dynasties")
        .select("dynasty_id, dynasties(name)")
        .eq("town_id", opts.townId)
      for (const td of tds ?? []) {
        const dynastyName = td.dynasties?.name
        const { data: sib } = await supabase
          .from("town_dynasties")
          .select("town_id")
          .eq("dynasty_id", td.dynasty_id)
        const townIds = (sib ?? []).map((r: any) => r.town_id).filter((t: string) => t !== opts.townId)
        if (townIds.length === 0) continue
        const { data: rows } = await supabase
          .from("stories")
          .select(SEL)
          .in("town_id", townIds)
          .eq("status", "published")
          .neq("id", storyId)
          .limit(8)
        consider(rows, dynastyName ? `the ${dynastyName} dynasty` : "a shared dynasty")
      }
    }

    // 2 ── shared tags
    const { data: myTags } = await supabase.from("story_tags").select("tag").eq("story_id", storyId)
    for (const tag of (myTags ?? []).map((t: any) => t.tag).filter(Boolean).slice(0, 6)) {
      const { data: tagRows } = await supabase
        .from("story_tags")
        .select("story_id")
        .eq("tag", tag)
        .neq("story_id", storyId)
        .limit(8)
      const ids = (tagRows ?? []).map((r: any) => r.story_id)
      if (ids.length === 0) continue
      const { data: rows } = await supabase.from("stories").select(SEL).in("id", ids).eq("status", "published").limit(8)
      consider(rows, `the theme “${tag}”`)
    }

    // 3 ── same era + category (ambient backfill, only if thin)
    if (found.size < limit && opts?.era && opts?.category) {
      const { data: rows } = await supabase
        .from("stories")
        .select(SEL)
        .eq("era", opts.era)
        .eq("category", opts.category)
        .eq("status", "published")
        .neq("id", storyId)
        .limit(8)
      const eraLabel = (eraMeta as any)[opts.era]?.label ?? opts.era
      consider(rows, `the ${eraLabel} period`)
    }

    return order.slice(0, limit).map((id) => found.get(id)!)
  } catch {
    return []
  }
}
