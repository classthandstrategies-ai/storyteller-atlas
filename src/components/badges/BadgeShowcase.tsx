"use client";

import { cn } from "@/lib/utils";
import {
  ScrollText,
  Feather,
  Users,
  Map,
  Shield,
  Medal,
  Library,
  BadgeCheck,
  Search,
  Compass,
  Sparkles,
  Trophy,
  Lock,
  Sprout,
  type LucideIcon,
} from "lucide-react";

interface BadgeDef {
  id: string;
  name: string;
  icon: LucideIcon;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  desc: string;
}

const badges: BadgeDef[] = [
  {
    id: "first_story",
    name: "First Ink",
    icon: ScrollText,
    rarity: "common",
    desc: "Published your first story",
  },
  {
    id: "ten_stories",
    name: "Dedicated Scribe",
    icon: Feather,
    rarity: "uncommon",
    desc: "Published 10 stories",
  },
  {
    id: "first_elder",
    name: "Elder's Friend",
    icon: Users,
    rarity: "common",
    desc: "Documented an elder",
  },
  {
    id: "first_tour",
    name: "Pathfinder",
    icon: Map,
    rarity: "common",
    desc: "Created a walking tour",
  },
  {
    id: "town_guardian",
    name: "Town Guardian",
    icon: Shield,
    rarity: "rare",
    desc: "Adopted a town",
  },
  {
    id: "heritage_gold",
    name: "Gold Keeper",
    icon: Medal,
    rarity: "epic",
    desc: "Heritage score 500+",
  },
  {
    id: "fifty_stories",
    name: "Master Chronicler",
    icon: Library,
    rarity: "legendary",
    desc: "Published 50 stories",
  },
  {
    id: "verified_five",
    name: "Truth Seeker",
    icon: BadgeCheck,
    rarity: "uncommon",
    desc: "5 stories verified by experts",
  },
  {
    id: "first_correction",
    name: "Fact Keeper",
    icon: Search,
    rarity: "common",
    desc: "Submitted your first correction",
  },
  {
    id: "map_explorer",
    name: "Map Explorer",
    icon: Compass,
    rarity: "uncommon",
    desc: "Visited 10 towns on the map",
  },
  {
    id: "elder_fifty",
    name: "Elder Council",
    icon: Users,
    rarity: "rare",
    desc: "Documented 5 elders",
  },
  {
    id: "mythbreaker",
    name: "Myth Keeper",
    icon: Sparkles,
    rarity: "epic",
    desc: "Published 5 legend stories",
  },
];

const rarityStyles: Record<
  string,
  { border: string; bg: string; label: string; text: string; glow: string }
> = {
  common: {
    border: "border-gray-200",
    bg: "bg-gray-50",
    label: "bg-gray-100 text-gray-500",
    text: "text-gray-600",
    glow: "",
  },
  uncommon: {
    border: "border-green-200",
    bg: "bg-green-50",
    label: "bg-green-100 text-green-700",
    text: "text-green-700",
    glow: "",
  },
  rare: {
    border: "border-blue-200",
    bg: "bg-blue-50",
    label: "bg-blue-100 text-blue-700",
    text: "text-blue-700",
    glow: "",
  },
  epic: {
    border: "border-purple-200",
    bg: "bg-purple-50",
    label: "bg-purple-100 text-purple-700",
    text: "text-purple-700",
    glow: "shadow-purple-100",
  },
  legendary: {
    border: "border-yellow-300",
    bg: "bg-yellow-50",
    label: "bg-yellow-100 text-yellow-700",
    text: "text-yellow-700",
    glow: "shadow-yellow-200",
  },
};

interface BadgeShowcaseProps {
  earnedBadgeIds: string[];
  showLocked?: boolean;
}

export default function BadgeShowcase({
  earnedBadgeIds,
  showLocked = true,
}: BadgeShowcaseProps) {
  const earnedSet = new Set(earnedBadgeIds);
  const earnedBadges = badges.filter((b) => earnedSet.has(b.id));
  const lockedBadges = badges.filter((b) => !earnedSet.has(b.id));

  return (
    <div className="space-y-6">
      {/* Earned badges */}
      <div>
        <h3 className="mb-3 flex items-center gap-2 font-serif text-base font-semibold text-ink-900">
          <Trophy className="h-4 w-4 text-gold-500" strokeWidth={1.75} />
          Earned Badges ({earnedBadges.length})
        </h3>
        {earnedBadges.length === 0 ? (
          <div className="rounded-xl border border-teal-100 bg-teal-50 py-8 text-center text-teal-600">
            <Sprout
              className="mx-auto mb-2 h-7 w-7 text-teal-500"
              strokeWidth={1.5}
            />
            <p className="text-sm">No badges yet — start contributing!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {earnedBadges.map((badge) => {
              const style = rarityStyles[badge.rarity];
              return (
                <div
                  key={badge.id}
                  className={cn(
                    "relative flex flex-col items-center rounded-xl border p-4 text-center shadow-sm",
                    style.border,
                    style.bg,
                    style.glow && `shadow-md ${style.glow}`
                  )}
                  title={badge.desc}
                >
                  <badge.icon
                    className={cn("mb-2 h-8 w-8", style.text)}
                    strokeWidth={1.5}
                  />
                  <p className="text-xs font-semibold leading-tight text-ink-900">
                    {badge.name}
                  </p>
                  <p className="mt-1 text-xs leading-tight text-gray-500">
                    {badge.desc}
                  </p>
                  <span
                    className={cn(
                      "mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                      style.label
                    )}
                  >
                    {badge.rarity}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Locked badges */}
      {showLocked && lockedBadges.length > 0 && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 font-serif text-base font-semibold text-ink-900">
            <Lock className="h-4 w-4 text-ink-400" strokeWidth={1.75} />
            Locked Badges ({lockedBadges.length})
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {lockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="relative flex flex-col items-center rounded-xl border border-gray-200 bg-gray-50 p-4 text-center opacity-60"
                title={badge.desc}
              >
                {/* Lock overlay */}
                <div className="relative mb-2">
                  <badge.icon
                    className="h-8 w-8 text-gray-400"
                    strokeWidth={1.5}
                  />
                  <Lock
                    className="absolute -right-1 -top-1 h-3.5 w-3.5 text-gray-400"
                    strokeWidth={2}
                  />
                </div>
                <p className="text-xs font-semibold leading-tight text-gray-500">
                  {badge.name}
                </p>
                <p className="mt-1 text-xs leading-tight text-gray-400">
                  {badge.desc}
                </p>
                <span className="mt-2 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium capitalize text-gray-400">
                  {badge.rarity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
