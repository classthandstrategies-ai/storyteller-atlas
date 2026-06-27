// ── Provenance scoring — the "Truth Ledger" ──────────────────────
// Documented stories earn a corroboration-based confidence score from their
// sources and community verification. Legends are deliberately NOT scored as
// weak facts — they are a different epistemic category (cultural memory, not
// documentary record), so they receive an "oral tradition" framing instead.

export type ProvenanceTier = "high" | "medium" | "low" | "legend";

export type ProvenanceInput = {
  storyType: string; // "documented" | "legend"
  sourceCount: number;
  confirms: number;
  disputes: number;
  isFeatured: boolean;
  corroborations?: number; // independent documented+sourced accounts supporting the same context
};

export type Provenance = {
  tier: ProvenanceTier;
  score: number; // 0..1 for documented; 0 for legend (meter hidden)
  label: string;
  blurb: string;
};

export function computeProvenance({
  storyType,
  sourceCount,
  confirms,
  disputes,
  isFeatured,
  corroborations = 0,
}: ProvenanceInput): Provenance {
  if (storyType === "legend") {
    return {
      tier: "legend",
      score: 0,
      label: "Oral tradition",
      blurb:
        "A living legend — valued as cultural memory, not a documentary record.",
    };
  }

  // Weighted evidence model, summing to 1.0 on a 10% baseline for being a
  // published documented account:
  //   sources (40%) + independent corroboration (15%) + verification (25%) + curator feature (10%).
  const sourcePart = (Math.min(sourceCount, 3) / 3) * 0.4;
  const corroborationPart = (Math.min(corroborations, 3) / 3) * 0.15;
  const votes = confirms + disputes;
  const votePart = (votes > 0 ? confirms / votes : 0.5) * 0.25; // neutral 0.5 when no votes
  const featuredPart = isFeatured ? 0.1 : 0;
  const score = Math.max(
    0,
    Math.min(1, 0.1 + sourcePart + corroborationPart + votePart + featuredPart)
  );

  if (score >= 0.75)
    return {
      tier: "high",
      score,
      label: "Well-corroborated",
      blurb:
        "Backed by sources and independently corroborated by other accounts.",
    };
  if (score >= 0.45)
    return {
      tier: "medium",
      score,
      label: "Corroborated",
      blurb:
        "Supported by sources — independent corroboration strengthens it further.",
    };
  return {
    tier: "low",
    score,
    label: "Needs corroboration",
    blurb:
      "Thinly sourced — add a citation or find a corroborating account to strengthen it.",
  };
}

export const TIER_COLOR: Record<ProvenanceTier, string> = {
  high: "#1F8B4C",
  medium: "#C8920A",
  low: "#C2410C",
  legend: "#6A1B9A",
};
