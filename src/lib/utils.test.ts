import { describe, it, expect } from "vitest";
import {
  cn,
  formatDate,
  truncate,
  slugify,
  readingTime,
  distanceKm,
} from "./utils";

describe("cn", () => {
  it("merges multiple class strings", () => {
    const result = cn("px-2", "text-sm");
    expect(result).toContain("px-2");
    expect(result).toContain("text-sm");
  });

  it("drops falsy values (false/undefined/null)", () => {
    const result = cn("base", false, undefined, null, "active");
    expect(result).toContain("base");
    expect(result).toContain("active");
    expect(result).not.toContain("false");
    expect(result).not.toContain("undefined");
    expect(result).not.toContain("null");
  });

  it("lets a later conflicting Tailwind class win (tailwind-merge)", () => {
    const result = cn("p-2", "p-4");
    expect(result).toContain("p-4");
    expect(result).not.toContain("p-2");
  });
});

describe("truncate", () => {
  it("returns the string unchanged when shorter than the limit", () => {
    expect(truncate("hello", 10)).toBe("hello");
  });

  it("returns the string unchanged when equal to the limit", () => {
    expect(truncate("hello", 5)).toBe("hello");
  });

  it("truncates and appends an ellipsis when longer than the limit", () => {
    // slice(0, max) then trimEnd() then append "…"
    expect(truncate("hello world", 5)).toBe("hello…");
  });

  it("trims trailing whitespace from the slice before the ellipsis", () => {
    // "hello world".slice(0, 6) === "hello " -> trimEnd -> "hello"
    expect(truncate("hello world", 6)).toBe("hello…");
  });
});

describe("formatDate", () => {
  it("returns a non-empty formatted string for a valid date string", () => {
    const result = formatDate("2026-06-22");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
    expect(result).not.toBe("Invalid Date");
    expect(result).toContain("2026");
  });

  it("returns a non-empty formatted string for a valid Date object", () => {
    const result = formatDate(new Date("2026-01-15T00:00:00Z"));
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
    expect(result).not.toBe("Invalid Date");
  });

  it("returns 'Invalid Date' for an unparseable input (no internal guard)", () => {
    // new Date("not-a-date").toLocaleDateString(...) === "Invalid Date"
    expect(formatDate("not-a-date")).toBe("Invalid Date");
  });
});

describe("slugify", () => {
  it("lowercases input", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("replaces spaces with hyphens", () => {
    expect(slugify("hello world")).toBe("hello-world");
  });

  it("replaces underscores and hyphens alike, collapsing into single hyphen", () => {
    // [\s_-]+ in the regex: spaces, underscores, and hyphens all merge
    expect(slugify("hello_world-earth")).toBe("hello-world-earth");
  });

  it("strips punctuation (non-word, non-space, non-hyphen)", () => {
    // punctuation is removed by the first .replace(/[^\w\s-]/g, "")
    expect(slugify("hello, world!")).toBe("hello-world");
  });

  it("collapses multiple consecutive separators into a single hyphen", () => {
    expect(slugify("hello   world")).toBe("hello-world");
    expect(slugify("hello___world")).toBe("hello-world");
  });

  it("trims leading hyphens", () => {
    expect(slugify("  leading")).toBe("leading");
    expect(slugify("__leading")).toBe("leading");
  });

  it("trims trailing hyphens", () => {
    expect(slugify("trailing  ")).toBe("trailing");
    expect(slugify("trailing__")).toBe("trailing");
  });

  it("handles a unicode/edge-case name with accents stripped", () => {
    // [^\w\s-] strips accented chars because \w only matches [a-zA-Z0-9_]
    // so "café" becomes "caf" and "São" becomes "So"
    expect(slugify("Café São Paulo")).toBe("caf-so-paulo");
  });
});

describe("readingTime", () => {
  it("returns 1 for a short text (fewer than 200 words)", () => {
    // wpm = 200, Math.ceil(words / 200)
    const short = "Hello world";
    expect(readingTime(short)).toBe(1);
  });

  it("returns 1 for exactly 200 words", () => {
    const exactly200 = Array(200).fill("word").join(" ");
    expect(readingTime(exactly200)).toBe(1);
  });

  it("returns 2 for 201 words (rounds up)", () => {
    const over200 = Array(201).fill("word").join(" ");
    expect(readingTime(over200)).toBe(2);
  });

  it("returns 1 for whitespace-only input (empty after trim)", () => {
    // "   ".trim() = "", split(/\s+/) = [""], length = 1, ceil(1/200) = 1
    expect(readingTime("   ")).toBe(1);
  });

  it("returns 1 for a truly empty string", () => {
    // "".trim() = "", split(/\s+/) = [""], length = 1, ceil(1/200) = 1
    expect(readingTime("")).toBe(1);
  });
});

describe("distanceKm", () => {
  it("returns 0 for identical coordinates", () => {
    expect(distanceKm(0, 0, 0, 0)).toBe(0);
    expect(distanceKm(28.6139, 77.209, 28.6139, 77.209)).toBe(0);
  });

  it("returns a known great-circle distance: Delhi to Mumbai", () => {
    // Delhi: 28.6139°N, 77.2090°E
    // Mumbai: 19.0760°N, 72.8777°E
    // Approx distance: ~1150-1170 km
    const d = distanceKm(28.6139, 77.209, 19.076, 72.8777);
    expect(d).toBeGreaterThan(1100);
    expect(d).toBeLessThan(1250);
  });

  it("is symmetric (a→b === b→a)", () => {
    const a = distanceKm(28.6139, 77.209, 19.076, 72.8777);
    const b = distanceKm(19.076, 72.8777, 28.6139, 77.209);
    expect(a).toBeCloseTo(b, 6);
  });

  it("increases with distance (monotonic sanity check)", () => {
    const base = { lat: 28.6139, lon: 77.209 };
    const near = distanceKm(base.lat, base.lon, 28.7, 77.3);
    const far = distanceKm(base.lat, base.lon, 19.076, 72.8777);
    expect(far).toBeGreaterThan(near);
  });
});
