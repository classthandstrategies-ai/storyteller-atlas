"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { rituForDate, MANUAL_THEME_FLAG } from "@/lib/ritu";

/**
 * Date-based seasonal auto-theme. On mount (client only), if the visitor has
 * not made an explicit theme choice (no MANUAL_THEME_FLAG in localStorage),
 * the theme is set to the ritu matching today's date — so the Atlas quietly
 * shifts with the Indian seasons. The moment a user picks a theme from the
 * switcher, the flag is set and this no longer overrides their choice.
 *
 * Renders nothing. `new Date()` is read in a client effect (safe — unlike
 * server/workflow contexts) so the season reflects the visitor's own clock.
 */
export function ThemeAutoInit() {
  const { setTheme } = useTheme();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const manual = window.localStorage.getItem(MANUAL_THEME_FLAG);
    if (manual === "1") return; // respect an explicit choice
    setTheme(rituForDate(new Date()));
  }, [setTheme]);

  return null;
}
