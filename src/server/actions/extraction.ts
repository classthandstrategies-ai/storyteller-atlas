// @ts-nocheck
"use server";

export type WikiExtraction = {
  title: string;
  summary: string;
  content: string;
  imageUrl: string | null;
  coordinates: { lat: number; lng: number } | null;
  wikiUrl: string;
  found: boolean;
};

type StoryDraft = {
  title: string;
  summary: string;
  content: string;
  suggestedCategory: string;
  suggestedEra: string;
  suggestedTags: string[];
};

async function fetchWikiSummary(query: string): Promise<WikiExtraction> {
  const empty: WikiExtraction = {
    title: query,
    summary: "",
    content: "",
    imageUrl: null,
    coordinates: null,
    wikiUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`,
    found: false,
  };

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "StorytellerAtlas/1.0 (heritage platform)" },
      next: { revalidate: 86400 }, // cache 24 hours
    });

    if (!res.ok) return empty;

    const data = await res.json();

    if (data.type === "disambiguation" || !data.extract) return empty;

    // Split into paragraphs and take first 2
    const paragraphs = data.extract
      .split("\n")
      .filter((p: string) => p.trim().length > 0);
    const firstTwo = paragraphs.slice(0, 2).join("\n\n");

    return {
      title: data.title ?? query,
      summary: data.description ?? firstTwo.slice(0, 200),
      content: firstTwo,
      imageUrl: data.thumbnail?.source ?? null,
      coordinates:
        data.coordinates != null
          ? { lat: data.coordinates.lat, lng: data.coordinates.lon }
          : null,
      wikiUrl: data.content_urls?.desktop?.page ?? empty.wikiUrl,
      found: true,
    };
  } catch {
    return empty;
  }
}

export async function extractFromWikipedia(
  query: string,
  townName?: string
): Promise<WikiExtraction> {
  // Try the exact query first; if not found and townName provided, try "query, townName"
  const result = await fetchWikiSummary(query);
  if (!result.found && townName) {
    const fallback = await fetchWikiSummary(`${query}, ${townName}`);
    if (fallback.found) return fallback;
  }
  return result;
}

export async function extractHistoryForTown(
  townName: string,
  // Reserved to disambiguate same-named towns across states; not yet used in the query.
  _stateName: string
): Promise<WikiExtraction[]> {
  const queries = [
    townName,
    `${townName} history`,
    `${townName} temples`,
    `${townName} battle`,
  ];

  const results = await Promise.allSettled(
    queries.map((q) => fetchWikiSummary(q))
  );

  return results
    .filter(
      (r): r is PromiseFulfilledResult<WikiExtraction> =>
        r.status === "fulfilled"
    )
    .map((r) => r.value);
}

export async function suggestStoryFromExtraction(
  extraction: WikiExtraction
): Promise<StoryDraft> {
  const text =
    `${extraction.title} ${extraction.summary} ${extraction.content}`.toLowerCase();

  // --- Category inference (values MUST be in theme.ts Category) ---
  // Ordered most-specific first; falls back to "archaeological" as the
  // neutral heritage bucket so the suggestion always renders a valid badge.
  let suggestedCategory = "archaeological";
  if (
    /freedom|independence movement|quit india|satyagraha|martyr|1857|revolt|uprising|mutiny/.test(
      text
    )
  ) {
    suggestedCategory = "freedom_struggle";
  } else if (
    /battle|war|siege|invasion|army|conquest|sacked|plunder/.test(text)
  ) {
    suggestedCategory = "battle_war";
  } else if (
    /temple|mandir|shrine|mosque|church|gurudwara|dargah|stupa|monastery|fort|palace|haveli|mahal|tomb|monument|gopuram/.test(
      text
    )
  ) {
    suggestedCategory = "temple_monument";
  } else if (
    /festival|fair|mela|celebration|ritual|procession|dance|music|cuisine/.test(
      text
    )
  ) {
    suggestedCategory = "cultural_festival";
  } else if (
    /myth|legend|mytholog|deity|goddess|epic|puran|avatar/.test(text)
  ) {
    suggestedCategory = "mythology_legend";
  } else if (/folk|tale|oral tradition|ballad|proverb|storyteller/.test(text)) {
    suggestedCategory = "folk_tale";
  } else if (
    /colonial|british raj|portuguese|dutch|french colony|east india company/.test(
      text
    )
  ) {
    suggestedCategory = "colonial_era";
  } else if (
    /trade|merchant|silk road|spice|market|bazaar|port|caravan/.test(text)
  ) {
    suggestedCategory = "trade_commerce";
  } else if (
    /river|lake|mountain|forest|wildlife|ecology|waterfall|cave|hill|delta/.test(
      text
    )
  ) {
    suggestedCategory = "natural_history";
  }

  // --- Era inference (values MUST be in theme.ts Era) ---
  // Falls back to "timeless" rather than an invalid "unknown".
  let suggestedEra = "timeless";
  if (
    /post.?independence|republic of india|1950s|1960s|1970s|modern india|21st century/.test(
      text
    )
  ) {
    suggestedEra = "post_independence";
  } else if (
    /colonial|british raj|east india company|1757|1857|1919|1942|1947|partition|independence/.test(
      text
    )
  ) {
    suggestedEra = "colonial";
  } else if (
    /mughal|akbar|aurangzeb|shah jahan|babur|jahangir|maratha|peshwa|shivaji|1526|1600s|1700s/.test(
      text
    )
  ) {
    // Mughal era (1526–1757); the Maratha rise falls within this window.
    suggestedEra = "mughal";
  } else if (
    /sultanate|khalji|tughlaq|vijayanagara|bahmani|hoysala|kakatiya|1200|1300|1400|1500/.test(
      text
    )
  ) {
    suggestedEra = "medieval";
  } else if (
    /chola|pallava|pandya|chalukya|rashtrakuta|gupta|harsha|satavahana/.test(
      text
    )
  ) {
    suggestedEra = "classical";
  } else if (
    /maurya|ashoka|vedic|harappa|indus valley|\bbce\b|\bbc\b|prehistoric|ancient/.test(
      text
    )
  ) {
    suggestedEra = "ancient";
  }

  // --- Tag extraction ---
  const tagCandidates: string[] = [];
  const tagPatterns: [RegExp, string][] = [
    [/temple|mandir|shrine/, "temple"],
    [/fort|fortress/, "fort"],
    [/palace|mahal/, "palace"],
    [/river|lake|water/, "water"],
    [/battle|war|revolt/, "conflict"],
    [/festival|celebration/, "festival"],
    [/trade|merchant/, "trade"],
    [/legend|myth|folk/, "folklore"],
    [/colonial|british/, "colonial"],
    [/mughal/, "mughal"],
    [/maratha/, "maratha"],
    [/ancient|vedic/, "ancient"],
    [/inscription|epigraphy/, "inscriptions"],
    [/archaeology|excavation/, "archaeology"],
  ];
  for (const [pattern, tag] of tagPatterns) {
    if (pattern.test(text)) tagCandidates.push(tag);
  }

  // Deduplicate tags
  const suggestedTags = [...new Set(tagCandidates)].slice(0, 6);

  return {
    title: extraction.title,
    summary: extraction.summary || extraction.content.slice(0, 200),
    content: extraction.content,
    suggestedCategory,
    suggestedEra,
    suggestedTags,
  };
}
