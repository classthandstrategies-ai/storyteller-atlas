"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { cn } from "@/lib/utils";

type StoryStatus = "all" | "published" | "draft";

interface Story {
  id: string;
  title: string;
  status: string;
  view_count: number | null;
  created_at: string;
  towns?: { name: string } | null;
}

export default function MyStoriesPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [stories, setStories] = useState<Story[]>([]);
  const [filter, setFilter] = useState<StoryStatus>("all");
  const [fetching, setFetching] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    let query = supabase
      .from("stories")
      .select("id, title, status, view_count, created_at, towns(name)")
      .eq("author_id", user.id)
      .order("created_at", { ascending: false });
    if (filter !== "all") query = (query as any).eq("status", filter);
    query.then(({ data }: { data: any }) => {
      setStories(data ?? []);
      setFetching(false);
    });
  }, [user, filter]);

  async function handleDelete(storyId: string) {
    if (!confirm("Delete this story? This cannot be undone.")) return;
    setDeletingId(storyId);
    await supabase.from("stories").delete().eq("id", storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    setDeletingId(null);
  }

  const FILTERS: { value: StoryStatus; label: string }[] = [
    { value: "all", label: "All" },
    { value: "published", label: "Published" },
    { value: "draft", label: "Drafts" },
  ];

  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-ink-50 px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-900">My Stories</h1>
        <Link
          href="/stories/new"
          className="rounded-lg bg-saffron-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-saffron-700"
        >
          + New Story
        </Link>
      </div>
      <div className="mb-6 flex gap-2">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              filter === value
                ? "bg-saffron-500 text-white"
                : "border border-gray-200 bg-white text-gray-600 hover:border-saffron-500 hover:text-saffron-500"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {fetching ? (
        <div className="py-16 text-center text-gray-400">
          Loading stories...
        </div>
      ) : stories.length === 0 ? (
        <div className="py-16 text-center">
          <p className="mb-4 text-lg text-gray-400">
            {filter === "all" ? "No stories yet" : "No " + filter + " stories"}
          </p>
          <Link
            href="/stories/new"
            className="inline-block rounded-xl bg-saffron-500 px-6 py-3 font-medium text-white transition-colors hover:bg-saffron-700"
          >
            Write your first story
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {stories.map((story) => (
            <li
              key={story.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink-900">
                  {story.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs",
                      story.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    )}
                  >
                    {story.status}
                  </span>
                  <span className="text-xs text-gray-400">
                    {story.view_count ?? 0} views
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(story.created_at).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  {story.towns?.name && (
                    <span className="text-xs text-gray-400">
                      {story.towns.name}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={"/stories/" + story.id + "/edit"}
                  className="text-sm font-medium text-saffron-500 hover:underline"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(story.id)}
                  disabled={deletingId === story.id}
                  className="text-sm text-red-500 hover:text-red-700 disabled:opacity-40"
                >
                  {deletingId === story.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
