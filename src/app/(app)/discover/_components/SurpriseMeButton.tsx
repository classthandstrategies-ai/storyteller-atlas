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

    if (!count || count === 0) { setLoading(false); return; }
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
      className="px-8 py-3 bg-saffron-500 text-white rounded-xl font-semibold text-lg hover:bg-saffron-700 transition-colors disabled:opacity-50 shadow-md"
    >
      {loading ? "Finding a story..." : "Surprise Me!"}
    </button>
  );
}
