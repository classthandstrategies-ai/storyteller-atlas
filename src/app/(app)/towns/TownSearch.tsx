"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export default function TownSearch({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    startTransition(() => {
      const params = val ? `?q=${encodeURIComponent(val)}` : "";
      router.push(`/towns${params}`);
    });
  };

  return (
    <div className="relative">
      <svg
        className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-900/40"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Search towns, states, or historical names..."
        className="w-full rounded-xl border border-teal-200 bg-white py-3 pl-10 pr-4 text-ink-900 transition-colors placeholder:text-ink-900/40 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
      />
      {isPending && (
        <div className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-saffron-500 border-t-transparent" />
      )}
    </div>
  );
}
