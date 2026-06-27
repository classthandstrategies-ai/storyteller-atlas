// @ts-nocheck
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Flame,
  Landmark,
  Swords,
  ScrollText,
  Heart,
  type LucideIcon,
} from "lucide-react";

const REACTIONS: { type: string; Icon: LucideIcon; label: string }[] = [
  { type: "lamp", Icon: Flame, label: "Enlightening" },
  { type: "temple", Icon: Landmark, label: "Sacred" },
  { type: "sword", Icon: Swords, label: "Valiant" },
  { type: "scroll", Icon: ScrollText, label: "Documented" },
  { type: "pray", Icon: Heart, label: "Reverential" },
];

interface Props {
  storyId: string;
  initialReactions: Record<string, number>;
}

export default function StoryReactions({ storyId, initialReactions }: Props) {
  const [reactions, setReactions] =
    useState<Record<string, number>>(initialReactions);
  const [userReacted, setUserReacted] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleReact = async (type: string) => {
    if (loading) return;
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/auth/login";
        return;
      }
      if (userReacted === type) {
        await supabase
          .from("story_reactions")
          .delete()
          .match({ story_id: storyId, user_id: user.id, reaction_type: type });
        setReactions((prev) => ({
          ...prev,
          [type]: Math.max(0, (prev[type] ?? 1) - 1),
        }));
        setUserReacted(null);
      } else {
        if (userReacted) {
          await supabase.from("story_reactions").delete().match({
            story_id: storyId,
            user_id: user.id,
            reaction_type: userReacted,
          });
          setReactions((prev) => ({
            ...prev,
            [userReacted!]: Math.max(0, (prev[userReacted!] ?? 1) - 1),
          }));
        }
        await supabase
          .from("story_reactions")
          .insert({ story_id: storyId, user_id: user.id, reaction_type: type });
        setReactions((prev) => ({ ...prev, [type]: (prev[type] ?? 0) + 1 }));
        setUserReacted(type);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-engraved rounded-xl bg-card p-5">
      <h3 className="eyebrow mb-4 text-saffron-600">
        How does this story move you?
      </h3>
      <div className="flex flex-wrap gap-2">
        {REACTIONS.map(({ type, Icon, label }) => {
          const count = reactions[type] ?? 0;
          const active = userReacted === type;
          return (
            <button
              key={type}
              onClick={() => handleReact(type)}
              disabled={loading}
              title={label}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all disabled:cursor-not-allowed ${
                active
                  ? "border-saffron-400 bg-saffron-50 font-semibold text-saffron-700"
                  : "border-ink-200 bg-ink-100 text-ink-500 hover:border-saffron-300 hover:text-saffron-600"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              {count > 0 && <span>{count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
