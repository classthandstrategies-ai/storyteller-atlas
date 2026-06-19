// Shared icon system — replaces emoji as the visual language of the Atlas.
// One consistent, line-based icon set (lucide) for categories, eras, story
// types and platform features, so the whole app reads as deliberately designed.
import {
  Landmark, Swords, Drama, Store, Sparkles, Building2, Flag, Leaf,
  BookOpen, Pickaxe, ScrollText, Feather, Map, Mic, Route, Compass,
  type LucideIcon,
} from "lucide-react";
import type { Category, StoryType } from "@/lib/theme";

export const categoryIcon: Record<Category, LucideIcon> = {
  temple_monument:   Landmark,
  battle_war:        Swords,
  cultural_festival: Drama,
  trade_commerce:    Store,
  mythology_legend:  Sparkles,
  colonial_era:      Building2,
  freedom_struggle:  Flag,
  natural_history:   Leaf,
  folk_tale:         BookOpen,
  archaeological:    Pickaxe,
};

export const storyTypeIcon: Record<StoryType, LucideIcon> = {
  documented: ScrollText,
  legend:     Feather,
};

export const featureIcon = { Map, Mic, Route, Landmark, Compass } as const;
