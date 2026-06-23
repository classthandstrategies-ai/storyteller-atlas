import { describe, it, expect } from "vitest";
import { cn, formatDate, truncate } from "./utils";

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
