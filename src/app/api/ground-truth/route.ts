// @ts-nocheck
// ── Ground Truth as a Service ─────────────────────────────────────
// The cited, machine-readable provenance layer. Given a place or story,
// return the claim, its EPISTEMIC CLASS (documented vs legend), a
// calibrated CONFIDENCE, the CITATIONS behind it, the cross-town
// CONNECTIONS, and a grounding_note that tells a consuming AI exactly
// how it may use the claim. This is the Black Swan in code: it reuses
// the same primitives the UI uses — computeProvenance() + getConnectedStories().
//
//   GET /api/ground-truth                  → self-describing service doc
//   GET /api/ground-truth?story=<slug>     → deep record (provenance + connections)
//   GET /api/ground-truth?town=<slug>      → all cited records for a place
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { computeProvenance } from "@/lib/provenance";
import { getConnectedStories } from "@/server/actions/connections";
import { getCorroborations } from "@/server/actions/corroboration";

export const dynamic = "force-dynamic";

const STORY_FIELDS =
  "id, title, slug, summary, story_type, era, category, is_featured, town_id, lat, lng, location_name, sources, towns ( name, state ), story_verifications ( vote )";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
};

function json(payload: unknown, status = 200) {
  return NextResponse.json(payload, { status, headers: CORS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

// Turn a story row into a cited, grounding-ready record.
function buildRecord(
  story: any,
  connections?: unknown[],
  corroborations?: any[]
) {
  const sources = Array.isArray(story.sources) ? story.sources : [];
  const votes = story.story_verifications ?? [];
  const confirms = votes.filter((v: any) => v.vote === "confirm").length;
  const disputes = votes.filter((v: any) => v.vote === "dispute").length;
  const isLegend = story.story_type === "legend";

  const prov = computeProvenance({
    storyType: story.story_type,
    sourceCount: sources.length,
    confirms,
    disputes,
    isFeatured: !!story.is_featured,
    corroborations: corroborations?.length ?? 0,
  });

  const grounding_note = isLegend
    ? "Living legend — cite as ORAL TRADITION, not as established fact. Attribute to the community that remembers it."
    : prov.tier === "low"
      ? "Documented but thinly sourced — corroborate before citing as fact."
      : "Documented and corroborated — may be cited as fact using the citations provided.";

  return {
    title: story.title,
    slug: story.slug,
    url: `/stories/${story.slug}`,
    type: story.story_type, // epistemic class — the key signal for grounding
    summary: story.summary ?? null,
    era: story.era ?? null,
    category: story.category ?? null,
    place: {
      town: story.towns?.name ?? null,
      state: story.towns?.state ?? null,
      lat: story.lat ?? null,
      lng: story.lng ?? null,
    },
    provenance: {
      tier: prov.tier, // high | medium | low | legend
      confidence: isLegend ? null : Math.round(prov.score * 100) / 100, // 0..1, null for legend by design
      label: prov.label,
      verification: { confirms, disputes },
      citations: sources.map((s: any) => ({
        title: s.title ?? null,
        url: s.url ?? null,
        type: s.type ?? null,
      })),
    },
    grounding_note,
    ...(connections
      ? {
          connections: connections.map((c: any) => ({
            title: c.title,
            slug: c.slug,
            url: `/stories/${c.slug}`,
            town: c.town_name ?? null,
            reason: c.reason, // the human-readable thread, e.g. "Through the Namgyal dynasty"
            kind: c.kind, // dynasty | tag | theme
          })),
        }
      : {}),
    // Independent supporting evidence — documented, sourced accounts that
    // corroborate this claim from OTHER towns. Feeds the confidence above.
    ...(corroborations && corroborations.length && !isLegend
      ? {
          corroboration: {
            count: corroborations.length,
            by: corroborations.map((c: any) => ({
              title: c.title,
              slug: c.slug,
              url: `/stories/${c.slug}`,
              town: c.town_name ?? null,
              basis: c.basis, // e.g. "the Namgyal dynasty"
              sources: c.sourceCount,
            })),
          },
        }
      : {}),
  };
}

const SERVICE = {
  service: "Storyteller Atlas — Ground Truth",
  description:
    "A cited, machine-readable provenance layer for India's hyperlocal heritage. Every record carries an epistemic class, a calibrated confidence, citations, and an explicit grounding instruction.",
  license:
    "Open / community — the stories belong to the communities they come from.",
  epistemic_model: {
    documented:
      "Verifiable history backed by sources; carries a 0..1 confidence and citations. May be cited as fact.",
    legend:
      "Oral tradition / folklore; deliberately NOT scored as fact (confidence is null). Cite as oral tradition only.",
  },
  endpoints: {
    "GET /api/ground-truth": "this service description",
    "GET /api/ground-truth?story=<slug>":
      "deep record: provenance + citations + cross-town connections",
    "GET /api/ground-truth?town=<slug>":
      "all published, cited records for a place",
  },
  example: "/api/ground-truth?story=gangtok-namgyal-chogyal-monasteries",
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const storySlug = searchParams.get("story");
  const townSlug = searchParams.get("town");
  const asOf = new Date().toISOString().slice(0, 10);

  // Self-describing root
  if (!storySlug && !townSlug) return json(SERVICE);

  const supabase = await createServerSupabase();

  try {
    // ── Single story: the deep, grounding-ready record ──
    if (storySlug) {
      const { data: story } = await (supabase as any)
        .from("stories")
        .select(STORY_FIELDS)
        .eq("slug", storySlug)
        .eq("is_published", true)
        .single();

      if (!story) {
        return json(
          {
            error: "not_found",
            message: `No published story with slug "${storySlug}".`,
            as_of: asOf,
          },
          404
        );
      }

      const [connections, corroborations] = await Promise.all([
        getConnectedStories(story.id, {
          townId: story.town_id,
          era: story.era,
          category: story.category,
          limit: 6,
        }),
        getCorroborations(story.id, {
          townId: story.town_id,
          era: story.era,
          category: story.category,
          limit: 4,
        }),
      ]);

      return json({
        service: SERVICE.service,
        license: SERVICE.license,
        as_of: asOf,
        query: { story: storySlug },
        record: buildRecord(story, connections, corroborations),
      });
    }

    // ── A place: all cited records for the town ──
    const { data: town } = await (supabase as any)
      .from("towns")
      .select("id, name, state, lat, lng, slug")
      .eq("slug", townSlug)
      .single();

    if (!town) {
      return json(
        {
          error: "not_found",
          message: `No town with slug "${townSlug}".`,
          as_of: asOf,
        },
        404
      );
    }

    const { data: stories } = await (supabase as any)
      .from("stories")
      .select(STORY_FIELDS)
      .eq("town_id", town.id)
      .eq("is_published", true)
      .limit(50);

    const records = (stories ?? []).map((s: any) => buildRecord(s));

    return json({
      service: SERVICE.service,
      license: SERVICE.license,
      as_of: asOf,
      query: { town: townSlug },
      place: {
        town: town.name,
        state: town.state,
        lat: town.lat,
        lng: town.lng,
      },
      count: records.length,
      records,
    });
  } catch (e: any) {
    return json(
      {
        error: "internal",
        message: e?.message ?? "Unexpected error.",
        as_of: asOf,
      },
      500
    );
  }
}
