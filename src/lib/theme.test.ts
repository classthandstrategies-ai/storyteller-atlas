import { describe, it, expect } from "vitest";
import { eraMeta, categoryMeta, storyTypeMeta, reactions } from "./theme";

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
