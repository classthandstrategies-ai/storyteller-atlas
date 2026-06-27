"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { rituForDate, MANUAL_THEME_FLAG } from "@/lib/ritu";

// ── Theme catalogue ─────────────────────────────────────────────
type ThemeOption = { key: string; glyph: string; name: string; sub: string };

// The six Ritus, in traditional Hindu-calendar order (spring first).
const SEASONS: ThemeOption[] = [
  {
    key: "vasanta",
    glyph: "🌸",
    name: "Vasanta",
    sub: "Spring · Chaitra–Vaishakha",
  },
  {
    key: "grishma",
    glyph: "☀️",
    name: "Grishma",
    sub: "Summer · Jyeshtha–Ashadha",
  },
  {
    key: "varsha",
    glyph: "🌧️",
    name: "Varsha",
    sub: "Monsoon · Shravana–Bhadrapada",
  },
  {
    key: "sharad",
    glyph: "🍂",
    name: "Sharad",
    sub: "Autumn · Ashwin–Kartika",
  },
  {
    key: "hemanta",
    glyph: "🌫️",
    name: "Hemanta",
    sub: "Pre-winter · Margashirsha–Pausha",
  },
  {
    key: "shishira",
    glyph: "❄️",
    name: "Shishira",
    sub: "Winter · Magha–Phalguna",
  },
];

// Signature / statement themes — bold standouts, not tied to a season.
const SIGNATURE: ThemeOption[] = [
  {
    key: "classic",
    glyph: "🧭",
    name: "Classic",
    sub: "Peacock Teal · the Atlas default",
  },
  { key: "royal", glyph: "👑", name: "Royal", sub: "Maroon & Gold" },
  { key: "sepia", glyph: "📜", name: "Sepia", sub: "Aged Manuscript" },
  { key: "midnight", glyph: "🌙", name: "Midnight", sub: "Indigo · Dark" },
];

const ALL = [...SEASONS, ...SIGNATURE];

export function RituThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isAuto, setIsAuto] = useState(true);

  // next-themes + localStorage resolve only on the client; render a stable
  // placeholder until mounted to avoid a hydration mismatch.
  useEffect(() => {
    setMounted(true);
    setIsAuto(window.localStorage.getItem(MANUAL_THEME_FLAG) !== "1");
  }, []);

  const activeKey = theme ?? "classic";
  const active = ALL.find((t) => t.key === activeKey) ?? SIGNATURE[0];

  // Explicit pick — records the choice so the seasonal auto-switch stops overriding.
  function choose(key: string) {
    window.localStorage.setItem(MANUAL_THEME_FLAG, "1");
    setIsAuto(false);
    setTheme(key);
  }

  // Back to automatic — clears the flag and applies today's season.
  function chooseAuto() {
    window.localStorage.removeItem(MANUAL_THEME_FLAG);
    setIsAuto(true);
    setTheme(rituForDate(new Date()));
  }

  const triggerGlyph = mounted ? (isAuto ? "🪔" : active.glyph) : "🧭";
  const triggerLabel = mounted ? (isAuto ? "Auto" : active.name) : "Ritu";

  function Row({ opt }: { opt: ThemeOption }) {
    const isActive = !isAuto && activeKey === opt.key;
    return (
      <DropdownMenu.Item
        onSelect={() => choose(opt.key)}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm outline-none transition-colors",
          "data-[highlighted]:bg-teal-50",
          isActive ? "text-teal-700" : "text-ink-700"
        )}
      >
        <span className="text-lg leading-none">{opt.glyph}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-tight">{opt.name}</span>
          <span className="block text-xs leading-tight text-ink-500">
            {opt.sub}
          </span>
        </span>
        {isActive && <Check className="h-4 w-4 shrink-0 text-teal-600" />}
      </DropdownMenu.Item>
    );
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Change theme"
          className="flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5 text-white/80 outline-none transition-all hover:border-white/30 hover:text-white focus-visible:border-white/40"
        >
          <span className="text-base leading-none">{triggerGlyph}</span>
          <span className="hidden text-[12px] font-medium lg:block">
            {triggerLabel}
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 max-h-[80vh] w-64 animate-fade-in overflow-y-auto rounded-2xl border border-ink-200 bg-ink-50 p-1.5 shadow-xl"
        >
          {/* Auto · Seasonal */}
          <DropdownMenu.Item
            onSelect={chooseAuto}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm outline-none transition-colors",
              "data-[highlighted]:bg-teal-50",
              isAuto ? "text-teal-700" : "text-ink-700"
            )}
          >
            <span className="text-lg leading-none">🪔</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-tight">
                Auto · Seasonal
              </span>
              <span className="block text-xs leading-tight text-ink-500">
                Follows the Indian ऋतु by date
              </span>
            </span>
            {isAuto && <Check className="h-4 w-4 shrink-0 text-teal-600" />}
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-1.5 h-px bg-ink-200" />
          <div className="px-3 pb-1">
            <p className="eyebrow text-ink-400">ऋतु · Seasons</p>
          </div>
          {SEASONS.map((opt) => (
            <Row key={opt.key} opt={opt} />
          ))}

          <DropdownMenu.Separator className="my-1.5 h-px bg-ink-200" />
          <div className="px-3 pb-1">
            <p className="eyebrow inline-flex items-center gap-1 text-ink-400">
              <Sparkles className="h-3 w-3" /> Signature
            </p>
          </div>
          {SIGNATURE.map((opt) => (
            <Row key={opt.key} opt={opt} />
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
