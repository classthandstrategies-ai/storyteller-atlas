import { NextResponse } from "next/server";
import {
  extractFromWikipedia,
  suggestStoryFromExtraction,
} from "@/server/actions/extraction";

// Wikipedia is fetched server-side; keep on the Node runtime.
export const runtime = "nodejs";

// GET /api/extract?q=<query>[&town=<townName>]
// Used by the admin Data Engine's "Wikipedia Import" step. Returns the
// extracted article plus a story suggestion whose category/era already
// match the theme.ts enums, so nothing renders as an unknown badge.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const town = searchParams.get("town")?.trim() || undefined;

  if (!q) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'." },
      { status: 400 }
    );
  }

  try {
    const extraction = await extractFromWikipedia(q, town);
    if (!extraction.found) {
      return NextResponse.json(
        { error: `No Wikipedia article found for "${q}".` },
        { status: 404 }
      );
    }

    const suggestion = await suggestStoryFromExtraction(extraction);

    return NextResponse.json({
      title: extraction.title,
      extract: extraction.content,
      summary: extraction.summary,
      imageUrl: extraction.imageUrl,
      coordinates: extraction.coordinates,
      wikiUrl: extraction.wikiUrl,
      suggestedCategory: suggestion.suggestedCategory,
      suggestedEra: suggestion.suggestedEra,
      suggestedTags: suggestion.suggestedTags,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Extraction failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
