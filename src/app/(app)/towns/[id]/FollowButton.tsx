// @ts-nocheck
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Check, Plus } from "lucide-react";

export default function FollowButton({
  townId,
  townName,
}: {
  townId: string;
  townName: string;
}) {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const toggle = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    if (following) {
      await supabase
        .from("town_follows")
        .delete()
        .eq("town_id", townId)
        .eq("user_id", user.id);
    } else {
      await supabase
        .from("town_follows")
        .insert({ town_id: townId, user_id: user.id });
    }
    setFollowing(!following);
    setLoading(false);
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold transition-all ${
        following
          ? "bg-gold-500 text-ink-900 hover:bg-teal-400"
          : "border border-gold-500 text-gold-500 hover:bg-gold-500/10"
      } disabled:opacity-50`}
    >
      {loading ? (
        "..."
      ) : following ? (
        <>
          <Check className="h-4 w-4" strokeWidth={2.5} /> Following
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" strokeWidth={2} /> Follow {townName}
        </>
      )}
    </button>
  );
}
