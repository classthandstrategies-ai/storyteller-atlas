export const colors = {
  saffron: {
    50: "#FFF7ED",
    100: "#FFEDD5",
    200: "#FED7AA",
    300: "#FDBA74",
    400: "#FB923C",
    500: "#F97316",
    600: "#EA580C",
    700: "#C2410C",
    800: "#9A3412",
    900: "#7C2D12",
  },
  maroon: {
    50: "#FDF2F8",
    100: "#FCE7F3",
    200: "#FBCFE8",
    300: "#F9A8D4",
    400: "#C2185B",
    500: "#880E4F",
    600: "#800020",
    700: "#6D001A",
    800: "#4A0012",
    900: "#2D000B",
  },
  gold: {
    50: "#FFFBEB",
    100: "#FEF3C7",
    200: "#FDE68A",
    300: "#FCD34D",
    400: "#FBBF24",
    500: "#DAA520",
    600: "#B8860B",
    700: "#92700C",
    800: "#6B5209",
    900: "#4A3806",
  },
  ink: {
    50: "#FFFDF7",
    100: "#FFF8F0",
    200: "#FFF0E0",
    300: "#E8DCC8",
    400: "#8B7355",
    500: "#5C4A32",
    600: "#3E2F1C",
    700: "#2A1F12",
    800: "#1A0F00",
    900: "#0D0700",
  },
} as const;

export type Era =
  | "ancient"
  | "classical"
  | "medieval"
  | "mughal"
  | "colonial"
  | "post_independence"
  | "timeless";
export type StoryType = "documented" | "legend";
export type Category =
  | "temple_monument"
  | "battle_war"
  | "cultural_festival"
  | "trade_commerce"
  | "mythology_legend"
  | "colonial_era"
  | "freedom_struggle"
  | "natural_history"
  | "folk_tale"
  | "archaeological";
export type ReactionType = "diya" | "temple" | "sword" | "scroll" | "namaste";
export type AppRole = "explorer" | "storyteller" | "curator" | "guardian";

export const eraMeta: Record<
  Era,
  { label: string; period: string; color: string; bg: string }
> = {
  ancient: {
    label: "Ancient",
    period: "Before 600 BCE",
    color: "#CD853F",
    bg: "#FFF8DC",
  },
  classical: {
    label: "Classical",
    period: "600 BCE – 1200 CE",
    color: "#2E7D32",
    bg: "#F1F8E9",
  },
  medieval: {
    label: "Medieval",
    period: "1200 – 1526",
    color: "#5D4037",
    bg: "#EFEBE9",
  },
  mughal: {
    label: "Mughal",
    period: "1526 – 1757",
    color: "#C62828",
    bg: "#FFF3E0",
  },
  colonial: {
    label: "Colonial",
    period: "1757 – 1947",
    color: "#37474F",
    bg: "#F5F0EB",
  },
  post_independence: {
    label: "Post-Independence",
    period: "1947 – Present",
    color: "#FF6F00",
    bg: "#FFF8E1",
  },
  timeless: {
    label: "Timeless",
    period: "Across all ages",
    color: "#6A1B9A",
    bg: "#F3E5F5",
  },
};

export const storyTypeMeta: Record<
  StoryType,
  { label: string; icon: string; color: string; bg: string; border: string }
> = {
  documented: {
    label: "Documented History",
    icon: "📜",
    color: "#2E7D32",
    bg: "#FAF6F1",
    border: "#D4C5A9",
  },
  legend: {
    label: "Living Legend",
    icon: "✨",
    color: "#6A1B9A",
    bg: "#F8F0FF",
    border: "#C9A0DC",
  },
};

export const categoryMeta: Record<
  Category,
  { label: string; icon: string; color: string }
> = {
  temple_monument: { label: "Temple & Monument", icon: "🛕", color: "#EA580C" },
  battle_war: { label: "Battle & War", icon: "⚔️", color: "#800020" },
  cultural_festival: {
    label: "Cultural Festival",
    icon: "🎭",
    color: "#DAA520",
  },
  trade_commerce: { label: "Trade & Commerce", icon: "🏪", color: "#5D4037" },
  mythology_legend: {
    label: "Mythology & Legend",
    icon: "✨",
    color: "#6A1B9A",
  },
  colonial_era: { label: "Colonial Era", icon: "🏛️", color: "#37474F" },
  freedom_struggle: { label: "Freedom Struggle", icon: "🇮🇳", color: "#FF6F00" },
  natural_history: { label: "Natural History", icon: "🌿", color: "#2E7D32" },
  folk_tale: { label: "Folk Tale", icon: "📖", color: "#8D6E63" },
  archaeological: { label: "Archaeological", icon: "🏺", color: "#CD853F" },
};

export const reactions = {
  diya: { emoji: "🪔", label: "Illuminating" },
  temple: { emoji: "🛕", label: "Sacred" },
  sword: { emoji: "⚔️", label: "Brave" },
  scroll: { emoji: "📜", label: "Well-documented" },
  namaste: { emoji: "🙏", label: "Respectful" },
} as const;
