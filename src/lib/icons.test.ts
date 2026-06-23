import { describe, it, expect } from "vitest";
import { categoryIcon, storyTypeIcon } from "./icons";

// TS unions are erased at runtime, so the canonical key lists from
// src/lib/theme.ts are hardcoded here. A missing icon entry would crash a
// badge/card at render, so these tests guard the maps against drift: adding a
// new enum value without a matching icon (or vice versa) must fail.

// Category — the 10 values from theme.ts `Category`.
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

// StoryType — the 2 values from theme.ts `StoryType`.
const STORY_TYPE_KEYS = ["documented", "legend"] as const;

const maps = [
  { name: "categoryIcon", map: categoryIcon, keys: CATEGORY_KEYS },
  { name: "storyTypeIcon", map: storyTypeIcon, keys: STORY_TYPE_KEYS },
] as const;

describe.each(maps)("$name icon map", ({ map, keys }) => {
  it("has an entry for every enum key", () => {
    for (const key of keys) {
      expect(map).toHaveProperty(key);
    }
  });

  it("maps every key to a defined, truthy icon component", () => {
    for (const key of keys) {
      const icon = (map as Record<string, unknown>)[key];
      expect(icon).toBeTruthy();
      expect(typeof icon).not.toBe("undefined");
    }
  });

  it("has exactly the expected number of entries (no extras, no gaps)", () => {
    expect(Object.keys(map)).toHaveLength(keys.length);
    expect(new Set(Object.keys(map))).toEqual(new Set(keys));
  });
});
