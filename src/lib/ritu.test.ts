import { describe, it, expect } from "vitest";
import { rituForDate, MANUAL_THEME_FLAG, type RituKey } from "./ritu";

// Day 15 of a given 1–12 month; day-of-month is irrelevant to the mapping.
const inMonth = (month1to12: number) =>
  new Date(2026, month1to12 - 1, 15, 12, 0, 0);

const EXPECTED: Record<number, RituKey> = {
  1: "shishira",
  2: "shishira",
  3: "vasanta",
  4: "vasanta",
  5: "grishma",
  6: "grishma",
  7: "varsha",
  8: "varsha",
  9: "sharad",
  10: "sharad",
  11: "hemanta",
  12: "hemanta",
};

const VALID_KEYS: RituKey[] = [
  "vasanta",
  "grishma",
  "varsha",
  "sharad",
  "hemanta",
  "shishira",
];

describe("rituForDate — seasonal auto-theme mapping", () => {
  it("maps every month to its ritu", () => {
    for (let m = 1; m <= 12; m++) {
      expect(rituForDate(inMonth(m))).toBe(EXPECTED[m]);
    }
  });

  it("every one of the six ritus is reachable across the year", () => {
    const produced = new Set(
      Array.from({ length: 12 }, (_, i) => rituForDate(inMonth(i + 1)))
    );
    expect([...produced].sort()).toEqual([...VALID_KEYS].sort());
  });

  it("only ever returns a valid season key (must match the registered theme keys)", () => {
    for (let m = 1; m <= 12; m++) {
      expect(VALID_KEYS).toContain(rituForDate(inMonth(m)));
    }
  });

  it("is independent of the day within a month", () => {
    for (const day of [1, 15, 28]) {
      expect(rituForDate(new Date(2026, 2, day))).toBe("vasanta"); // March → vasanta
    }
  });

  it("handles season boundaries correctly", () => {
    expect(rituForDate(new Date(2026, 1, 28))).toBe("shishira"); // Feb 28 → winter
    expect(rituForDate(new Date(2026, 2, 1))).toBe("vasanta"); // Mar 1 → spring
    expect(rituForDate(new Date(2026, 11, 31))).toBe("hemanta"); // Dec 31 → pre-winter
    expect(rituForDate(new Date(2027, 0, 1))).toBe("shishira"); // Jan 1 → winter
  });

  it("MANUAL_THEME_FLAG is the stable contract shared with the theme switcher", () => {
    // Renaming this without updating RituThemeSwitcher/ThemeAutoInit silently
    // breaks the auto-vs-manual theme toggle — pin the literal value.
    expect(MANUAL_THEME_FLAG).toBe("atlas-theme-manual");
  });
});
