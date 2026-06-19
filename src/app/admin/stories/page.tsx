// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import { approveStory, rejectStory, featureStory } from "@/server/actions/stories";
import { Inbox, Check, X, Star, Users, MapPin, Clock } from "lucide-react";

async function getStoryQueue(supabase: any, status: string) {
  const query = (supabase as any)
    .from("stories")
    .select(
      `id, title, slug, excerpt, status, story_type, era, created_at,
       profiles(display_name, avatar_url),
       towns(name, state)`
    )
    .order("created_at", { ascending: false });

  if (status !== "all") query.eq("status", status);
  const { data } = await query.limit(50);
  return data ?? [];
}

export default async function AdminStoriesPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const supabase = await createServerSupabase();
  const activeStatus = searchParams.status ?? "pending";
  const stories = await getStoryQueue(supabase, activeStatus);

  const tabs = [
    { value: "pending", label: "Pending" },
    { value: "published", label: "Published" },
    { value: "featured", label: "Featured" },
    { value: "rejected", label: "Rejected" },
    { value: "all", label: "All" },
  ];

  const statusColors: Record<string, string> = {
    published: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    featured: "bg-teal-100 text-teal-700",
    draft: "bg-gray-100 text-gray-600",
    rejected: "bg-red-100 text-red-600",
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="text-2xl font-serif text-teal-900 mt-1">Story Queue</h1>
        <p className="text-sm text-teal-700/70 mt-1">
          Review and moderate community contributions
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-teal-50 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <a
            key={tab.value}
            href={`/admin/stories?status=${tab.value}`}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeStatus === tab.value
                ? "bg-white text-teal-900 shadow-sm"
                : "text-teal-700/60 hover:text-teal-800"
            }`}
          >
            {tab.label}
          </a>
        ))}
      </div>

      {/* Story List */}
      {stories.length === 0 ? (
        <div className="text-center py-16 text-teal-700/50">
          <Inbox className="h-10 w-10 mx-auto mb-3 text-teal-300" strokeWidth={1.5} />
          <p>No {activeStatus} stories</p>
        </div>
      ) : (
        <div className="space-y-3">
          {stories.map((story: any) => (
            <div
              key={story.id}
              className="bg-white rounded-xl border border-teal-100 p-5 shadow-sm hover:border-teal-200 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        statusColors[story.status] ?? "bg-gray-100"
                      }`}
                    >
                      {story.status}
                    </span>
                    <span className="text-xs text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">
                      {story.era ?? "Unknown Era"}
                    </span>
                    <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                      {story.story_type ?? "story"}
                    </span>
                  </div>
                  <h3 className="font-semibold text-teal-900 truncate">{story.title}</h3>
                  <p className="text-sm text-teal-700/60 mt-1 line-clamp-2">
                    {story.excerpt ?? "No excerpt"}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-teal-700/50">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {story.profiles?.display_name ?? "Unknown"}
                    </span>
                    {story.towns && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {story.towns.name}, {story.towns.state}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {new Date(story.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <a
                    href={`/stories/${story.slug}`}
                    target="_blank"
                    className="text-xs px-3 py-1.5 rounded-md bg-teal-50 text-teal-700 hover:bg-teal-100 transition-colors text-center"
                  >
                    Preview
                  </a>
                  {story.status === "pending" && (
                    <>
                      <form action={approveStory.bind(null, story.id)}>
                        <button
                          type="submit"
                          className="w-full inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-green-600 text-white hover:bg-green-700 transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2} /> Approve
                        </button>
                      </form>
                      <form action={featureStory.bind(null, story.id)}>
                        <button
                          type="submit"
                          className="w-full inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-teal-500 text-white hover:bg-teal-600 transition-colors"
                        >
                          <Star className="h-3.5 w-3.5" strokeWidth={2} /> Feature
                        </button>
                      </form>
                      <form action={rejectStory.bind(null, story.id)}>
                        <button
                          type="submit"
                          className="w-full inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={2} /> Reject
                        </button>
                      </form>
                    </>
                  )}
                  {story.status === "published" && (
                    <form action={featureStory.bind(null, story.id)}>
                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-teal-500 text-white hover:bg-teal-600 transition-colors"
                      >
                        <Star className="h-3.5 w-3.5" strokeWidth={2} /> Feature
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
