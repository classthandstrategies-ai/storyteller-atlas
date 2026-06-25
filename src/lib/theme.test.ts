import { describe, it, expect } from "vitest";
import { eraMeta, categoryMeta, storyTypeMeta, reactions, colors } from "./theme";

// TS type unions are erased at runtime, so we hardcode the EXPECTED key lists
// (mirrored from src/lib/theme.ts). If an enum value is added without
// corresponding metadata, the count/key-set assertions below will fail.
const ERA_KEYS = [
  "ancient",
  "classical",
  "medieval",
  "mughal",
  "colonial",
  "post_independence",
  "timeless",
] as const;

const CATEGORY_KEYS = [
  "temple_monument",
  "battle_war",
  "cultural_festival",
  "trade_commerce",
  "mythology_legend",
  "colonial_era",
  "freedom_struggle",
  "natural_history",
  "folk_tale",
  "archaeological",
] as const;

const STORY_TYPE_KEYS = ["documented", "legend"] as const;

const REACTION_KEYS = ["diya", "temple", "sword", "scroll", "namaste"] as const;

const HEX = /^#[0-9A-Fa-f]{6}$/;

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;

describe("eraMeta", () => {
  it("has an entry for every Era key", () => {
    expect(Object.keys(eraMeta).sort()).toEqual([...ERA_KEYS].sort());
  });

  it.each(ERA_KEYS)("%s has non-empty label/period and hex color/bg", (key) => {
    const entry = eraMeta[key];
    expect(entry).toBeDefined();
    expect(isNonEmptyString(entry.label)).toBe(true);
    expect(isNonEmptyString(entry.period)).toBe(true);
    expect(entry.color).toMatch(HEX);
    expect(entry.bg).toMatch(HEX);
  });
});

describe("categoryMeta", () => {
  it("has an entry for every Category key", () => {
    expect(Object.keys(categoryMeta).sort()).toEqual([...CATEGORY_KEYS].sort());
  });

  it.each(CATEGORY_KEYS)("%s has non-empty label/icon and hex color", (key) => {
    const entry = categoryMeta[key];
    expect(entry).toBeDefined();
    expect(isNonEmptyString(entry.label)).toBe(true);
    expect(isNonEmptyString(entry.icon)).toBe(true);
    expect(entry.color).toMatch(HEX);
  });
});

describe("storyTypeMeta", () => {
  it("has an entry for every StoryType key", () => {
    expect(Object.keys(storyTypeMeta).sort()).toEqual(
      [...STORY_TYPE_KEYS].sort()
    );
  });

  it.each(STORY_TYPE_KEYS)(
    "%s has non-empty label/icon and hex color/bg/border",
    (key) => {
      const entry = storyTypeMeta[key];
      expect(entry).toBeDefined();
      expect(isNonEmptyString(entry.label)).toBe(true);
      expect(isNonEmptyString(entry.icon)).toBe(true);
      expect(entry.color).toMatch(HEX);
      expect(entry.bg).toMatch(HEX);
      expect(entry.border).toMatch(HEX);
    }
  );
});

describe("reactions", () => {
  it("has an entry for every ReactionType key", () => {
    expect(Object.keys(reactions).sort()).toEqual([...REACTION_KEYS].sort());
  });

  it.each(REACTION_KEYS)("%s has non-empty emoji and label", (key) => {
    const entry = reactions[key];
    expect(entry).toBeDefined();
    expect(isNonEmptyString(entry.emoji)).toBe(true);
    expect(isNonEmptyString(entry.label)).toBe(true);
  });
});

describe("metadata counts are exactly as expected", () => {
  it("has 7 eras, 10 categories, 2 story types, 5 reactions", () => {
    expect(Object.keys(eraMeta)).toHaveLength(7);
    expect(Object.keys(categoryMeta)).toHaveLength(10);
    expect(Object.keys(storyTypeMeta)).toHaveLength(2);
    expect(Object.keys(reactions)).toHaveLength(5);
  });
});

// ---------------------------------------------------------------------------
// Domain-invariant tests — rules beyond simple presence that, if broken,
// silently corrupt the product
// ---------------------------------------------------------------------------

describe("eraMeta keys are valid JSON / URL-safe identifiers", () => {
  it.each(Object.keys(eraMeta))(
    "%s has no spaces or special characters",
    (key) => {
      // Keys act as JSON property names and may appear in URL params; spaces
      // or non-alphanumeric chars (except underscore) would break both.
      expect(key).toMatch(/^[a-z][a-z0-9_]*$/);
    }
  );
});

describe("storyTypeMeta visual distinctiveness", () => {
  it("documented and legend use different colors", () => {
    // A UI that renders both StoryTypes as the same colour cannot visually
    // distinguish Documented History from Living Legend — a silent UX bug.
    expect(storyTypeMeta.documented.color).not.toBe(
      storyTypeMeta.legend.color
    );
  });
});

describe("eraMeta period chronological order", () => {
  // Extract a numeric start year from a period string like "Before 600 BCE",
  // "600 BCE – 1200 CE", "1947 – Present", or "Across all ages".
  const startYear = (period: string): number => {
    if (period.startsWith("Across")) return Infinity; // timeless spans all
    if (period.startsWith("Before")) {
      const m = period.match(/(\d+)/);
      return m ? -parseInt(m[1], 10) : NaN;
    }
    const m = period.match(/^(\d+)/);
    return m ? parseInt(m[1], 10) : NaN;
  };

  it("era periods are chronologically increasing (except timeless)", () => {
    // The app relies on insertion order of Object.keys(eraMeta) to drive
    // Chronoscape display. Verify period start years increase through
    // history until the final timeless entry.
    const entries = Object.entries(eraMeta);
    for (let i = 0; i < entries.length - 1; i++) {
      const a = startYear(entries[i][1].period);
      const b = startYear(entries[i + 1][1].period);
      expect(
        a <= b,
        `era "${entries[i][0]}" (${entries[i][1].period}) should come before "${entries[i + 1][0]}" (${entries[i + 1][1].period})`
      ).toBe(true);
    }
    // The first era should be the most ancient
    expect(entries[0][0]).toBe("ancient");
    // The last era should be timeless (spans all ages)
    expect(entries[entries.length - 1][0]).toBe("timeless");
  });
});

describe("colors export is a record of palettes with valid hex values", () => {
  it.each(Object.entries(colors))(
    "%s palette values are all valid 6-digit hex strings",
    (_name, palette) => {
      for (const shade of Object.values(palette as Record<string, unknown>)) {
        expect(typeof shade).toBe("string");
        expect(shade).toMatch(HEX);
      }
    }
  );
});

describe("reactions entries are unique", () => {
  it("no two reactions share the same emoji", () => {
    const emojis = Object.values(reactions).map((r) => r.emoji);
    expect(new Set(emojis).size).toBe(emojis.length);
  });

  it("no two reactions share the same label", () => {
    const labels = Object.values(reactions).map((r) => r.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});
