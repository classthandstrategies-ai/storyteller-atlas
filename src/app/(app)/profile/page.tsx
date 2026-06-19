// @ts-nocheck
import { redirect } from "next/navigation";
import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { eraMeta, categoryMeta } from "@/lib/theme";
import { Check, Award, ArrowRight } from "lucide-react";

const ROLE_ORDER = ["Explorer", "Storyteller", "Curator", "Guardian"] as const;

const ROLE_REQUIREMENTS: Record<string, { stories: number; verifications: number; label: string }> = {
  Explorer: { stories: 0, verifications: 0, label: "Starting role" },
  Storyteller: { stories: 5, verifications: 10, label: "5 stories + 10 verifications" },
  Curator: { stories: 20, verifications: 50, label: "20 stories + 50 verifications" },
  Guardian: { stories: 50, verifications: 200, label: "50 stories + 200 verifications" },
};

const ROLE_COLORS: Record<string, string> = {
  Explorer: "bg-teal-100 text-teal-800",
  Storyteller: "bg-saffron-100 text-saffron-800",
  Curator: "bg-gold-100 text-yellow-800",
  Guardian: "bg-ink-800 text-white",
};

const RARITY_COLORS: Record<string, string> = {
  common: "border-gray-300 text-gray-600",
  rare: "border-blue-400 text-blue-600",
  epic: "border-purple-500 text-purple-700",
  legendary: "border-yellow-500 text-yellow-600",
};

export default async function ProfilePage() {
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/auth/login");

  const [{ count: storyCount }, { count: tourCount }, { count: verificationCount }, { count: commentCount }] =
    await Promise.all([
      supabase.from("stories").select("*", { count: "exact", head: true }).eq("author_id", user.id),
      supabase.from("tours").select("*", { count: "exact", head: true }).eq("author_id", user.id),
      supabase.from("story_verifications").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("comments").select("*", { count: "exact", head: true }).eq("author_id", user.id),
    ]);

  const { data: badges } = await supabase
    .from("user_badges")
    .select("*, badge:badges(*)")
    .eq("user_id", user.id)
    .order("earned_at", { ascending: false });

  const { data: recentStories } = await supabase
    .from("stories")
    .select("id, title, status, view_count, created_at, town:towns(name)")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const heritageScore = profile.heritage_score ?? 0;
  const scoreBreakdown = {
    stories: (storyCount ?? 0) * 10,
    verifications: verificationCount ?? 0,
  };

  const currentRoleIndex = ROLE_ORDER.indexOf(profile.role as (typeof ROLE_ORDER)[number]);
  const nextRole = ROLE_ORDER[currentRoleIndex + 1];
  const nextReq = nextRole ? ROLE_REQUIREMENTS[nextRole] : null;
  const progressPct = nextReq
    ? Math.min(
        100,
        Math.round(
          (((storyCount ?? 0) / nextReq.stories) * 50 + ((verificationCount ?? 0) / nextReq.verifications) * 50)
        )
      )
    : 100;

  const joinedDate = new Date(profile.created_at).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen bg-ink-50 py-10 px-4 max-w-4xl mx-auto">
      {/* Hero */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-10">
        <div className="w-28 h-28 rounded-full bg-teal-100 border-4 border-saffron-500 overflow-hidden flex-shrink-0">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.display_name ?? "Avatar"} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl text-saffron-500 font-bold">
              {(profile.display_name ?? profile.username ?? "?")[0].toUpperCase()}
            </div>
          )}
        </div>
        <div className="text-center sm:text-left flex-1">
          <h1 className="text-3xl font-bold text-ink-900">{profile.display_name ?? profile.username}</h1>
          {profile.username && (
            <p className="text-saffron-500 text-sm mt-0.5">@{profile.username}</p>
          )}
          <span
            className={cn(
              "inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-semibold",
              ROLE_COLORS[profile.role] ?? "bg-gray-100 text-gray-700"
            )}
          >
            {profile.role}
          </span>
          <p className="text-xs text-gray-500 mt-1">Member since {joinedDate}</p>
        </div>
        <Link
          href="/profile/settings"
          className="shrink-0 text-sm px-4 py-2 rounded-lg border border-saffron-500 text-saffron-500 hover:bg-saffron-500 hover:text-white transition-colors"
        >
          Edit Profile
        </Link>
      </div>

      {/* Heritage Score */}
      <section className="bg-teal-50 border border-teal-200 rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-ink-900 mb-3">Heritage Score</h2>
        <div className="flex items-end gap-4">
          <span className="text-6xl font-bold text-gold-500">{heritageScore.toLocaleString()}</span>
          <div className="text-sm text-gray-600 mb-1 space-y-0.5">
            <p>Stories × 10 = <strong>{scoreBreakdown.stories}</strong></p>
            <p>Verifications × 1 = <strong>{scoreBreakdown.verifications}</strong></p>
          </div>
        </div>
      </section>

      {/* Role Progression */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-ink-900 mb-4">Role Progression</h2>
        <div className="flex gap-2 mb-4 flex-wrap">
          {ROLE_ORDER.map((role, idx) => (
            <div
              key={role}
              className={cn(
                "flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border",
                idx < currentRoleIndex
                  ? "bg-green-50 border-green-300 text-green-700"
                  : idx === currentRoleIndex
                  ? "bg-saffron-500 border-saffron-500 text-white"
                  : "bg-gray-50 border-gray-200 text-gray-400"
              )}
            >
              {idx < currentRoleIndex && <Check className="h-3 w-3" strokeWidth={2.5} />}
              {role}
            </div>
          ))}
        </div>
        {nextRole && nextReq ? (
          <>
            <p className="text-sm text-gray-600 mb-2">
              Next: <strong>{nextRole}</strong> — {nextReq.label}
            </p>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div
                className="bg-saffron-500 h-3 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">{progressPct}% complete</p>
          </>
        ) : (
          <p className="text-sm text-gold-500 font-semibold">Maximum role achieved!</p>
        )}
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Stories", value: storyCount ?? 0 },
          { label: "Tours", value: tourCount ?? 0 },
          { label: "Verifications", value: verificationCount ?? 0 },
          { label: "Comments", value: commentCount ?? 0 },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-ink-900">{stat.value.toLocaleString()}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Badge Showcase */}
      {badges && badges.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-ink-900 mb-4">Badges Earned</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {badges.map((ub: any) => (
              <div
                key={ub.id}
                title={ub.badge?.description ?? ub.badge?.name}
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-xl border-2 bg-white",
                  RARITY_COLORS[ub.badge?.rarity ?? "common"]
                )}
              >
                {ub.badge?.icon ? (
                  <span className="text-2xl">{ub.badge.icon}</span>
                ) : (
                  <Award className="h-6 w-6" strokeWidth={1.5} />
                )}
                <span className="text-xs font-medium text-center leading-tight">{ub.badge?.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Stories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink-900">Recent Stories</h2>
          <Link href="/profile/stories" className="inline-flex items-center gap-1 text-sm text-saffron-500 hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {recentStories && recentStories.length > 0 ? (
          <ul className="space-y-3">
            {recentStories.map((story: any) => (
              <li key={story.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink-900">{story.title}</p>
                  <p className="text-xs text-gray-400">
                    {story.town?.name} · {new Date(story.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <span
                    className={cn(
                      "text-xs px-2 py-0.5 rounded-full",
                      story.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    )}
                  >
                    {story.status}
                  </span>
                  <span className="text-xs text-gray-400">{story.view_count ?? 0} views</span>
                  <Link href={`/stories/${story.id}/edit`} className="text-xs text-saffron-500 hover:underline">
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-10 text-gray-400">
            <p className="text-lg mb-2">No stories yet</p>
            <Link
              href="/stories/new"
              className="inline-block mt-2 px-5 py-2 bg-saffron-500 text-white rounded-lg text-sm hover:bg-saffron-700 transition-colors"
            >
              Write your first story
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
