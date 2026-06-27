"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

export function SurpriseMeButton() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  async function handleSurprise() {
    setLoading(true);
    const { count } = await supabase
      .from("stories")
      .select("*", { count: "exact", head: true })
      .eq("status", "published");

    if (!count || count === 0) {
      setLoading(false);
      return;
    }
    const randomOffset = Math.floor(Math.random() * count);
    const { data } = await supabase
      .from("stories")
      .select("id")
      .eq("status", "published")
      .range(randomOffset, randomOffset)
      .single();

    setLoading(false);
    if (data) router.push("/stories/" + (data as any).id);
  }

  return (
    <button
      onClick={handleSurprise}
      disabled={loading}
      className="rounded-xl bg-saffron-500 px-8 py-3 text-lg font-semibold text-white shadow-md transition-colors hover:bg-saffron-700 disabled:opacity-50"
    >
      {loading ? "Finding a story..." : "Surprise Me!"}
    </button>
  );
}
