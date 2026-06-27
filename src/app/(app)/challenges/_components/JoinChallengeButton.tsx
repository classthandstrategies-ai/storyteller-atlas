"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { cn } from "@/lib/utils";

export function JoinChallengeButton({
  challengeId,
  joined,
  completed,
}: {
  challengeId: string;
  joined: boolean;
  completed: boolean;
}) {
  const { user } = useAuth();
  const supabase = createClient();
  const [isJoined, setIsJoined] = useState(joined);
  const [loading, setLoading] = useState(false);

  async function handleJoin() {
    if (!user || isJoined) return;
    setLoading(true);
    await (supabase as any).from("challenge_participants").upsert({
      challenge_id: challengeId,
      user_id: user.id,
      progress: 0,
      completed: false,
      joined_at: new Date().toISOString(),
    });
    setIsJoined(true);
    setLoading(false);
  }

  if (completed) {
    return <span className="text-xs font-medium text-green-600">Done!</span>;
  }

  return (
    <button
      onClick={handleJoin}
      disabled={isJoined || loading}
      className={cn(
        "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
        isJoined
          ? "cursor-default bg-green-100 text-green-700"
          : "bg-saffron-500 text-white hover:bg-saffron-600 disabled:opacity-50"
      )}
    >
      {loading ? "..." : isJoined ? "Joined" : "Join Challenge"}
    </button>
  );
}
