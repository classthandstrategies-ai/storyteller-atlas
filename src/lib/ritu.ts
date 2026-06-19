// Maps a calendar date to one of the six Indian ritus (seasons), used for the
// date-based seasonal auto-theme. The keys match the next-themes theme keys
// registered in src/app/layout.tsx and the .theme-<key> palettes in globals.css.
// Two months per ritu, following the traditional Hindu calendar.

export type RituKey =
  | "vasanta"  // Spring     · Chaitra–Vaishakha   · Mar–Apr
  | "grishma"  // Summer     · Jyeshtha–Ashadha    · May–Jun
  | "varsha"   // Monsoon    · Shravana–Bhadrapada · Jul–Aug
  | "sharad"   // Autumn     · Ashwin–Kartika      · Sep–Oct
  | "hemanta"  // Pre-winter · Margashirsha–Pausha · Nov–Dec
  | "shishira"; // Winter    · Magha–Phalguna      · Jan–Feb

/** The localStorage flag that records the user made an explicit theme choice. */
export const MANUAL_THEME_FLAG = "atlas-theme-manual";

/** Returns the ritu (seasonal theme key) for a given date. */
export function rituForDate(date: Date): RituKey {
  const month = date.getMonth() + 1; // 1–12
  if (month === 3 || month === 4) return "vasanta";
  if (month === 5 || month === 6) return "grishma";
  if (month === 7 || month === 8) return "varsha";
  if (month === 9 || month === 10) return "sharad";
  if (month === 11 || month === 12) return "hemanta";
  return "shishira"; // 1, 2
}
