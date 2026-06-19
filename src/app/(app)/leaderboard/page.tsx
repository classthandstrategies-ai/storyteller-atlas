import { createServerSupabase } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Trophy, Medal, Award, type LucideIcon } from "lucide-react";

const ROLE_COLORS: Record<string, string> = {
  Explorer: "bg-teal-100 text-teal-800",
  Storyteller: "bg-saffron-100 text-saffron-800",
  Curator: "bg-gold-100 text-gold-700",
  Guardian: "bg-ink-900 text-white",
};

const PODIUM_STYLES: {
  rank: number; Icon: LucideIcon; bg: string; text: string; iconColor: string; size: string; height: string;
}[] = [
  { rank: 1, Icon: Trophy, bg: "bg-gold-50 border-gold-300", text: "text-gold-700", iconColor: "text-gold-500", size: "h-8 w-8", height: "h-32" },
  { rank: 2, Icon: Medal, bg: "bg-ink-100 border-ink-300", text: "text-ink-500", iconColor: "text-ink-400", size: "h-7 w-7", height: "h-24" },
  { rank: 3, Icon: Award, bg: "bg-saffron-50 border-saffron-300", text: "text-saffron-600", iconColor: "text-saffron-500", size: "h-6 w-6", height: "h-20" },
];

const RANK_ICONS: LucideIcon[] = [Trophy, Medal, Award];
const RANK_ICON_COLORS = ["text-gold-500", "text-ink-400", "text-saffron-500"];

export default async function LeaderboardPage() {
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // All time leaderboard
  const { data: allTimeProfiles } = await supabase
    .from("profiles")
    .select("id, display_name, username, avatar_url, role, heritage_score, story_count")
    .order("heritage_score", { ascending: false })
    .limit(50);

  // This month: get profiles with most activity this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { data: monthlyStories } = await supabase
    .from("stories")
    .select("author_id")
    .eq("status", "published")
    .gte("created_at", startOfMonth.toISOString());

  // Count stories per author this month
  const monthlyCounts: Record<string, number> = {};
  (monthlyStories ?? []).forEach((s: any) => {
    monthlyCounts[s.author_id] = (monthlyCounts[s.author_id] ?? 0) + 1;
  });

  // Get profiles for monthly leaderboard
  const monthlyAuthorIds = Object.keys(monthlyCounts);
  const { data: monthlyProfiles } = monthlyAuthorIds.length > 0
    ? await supabase
        .from("profiles")
        .select("id, display_name, username, avatar_url, role, heritage_score, story_count")
        .in("id", monthlyAuthorIds)
    : { data: [] };

  const monthlyRanked = (monthlyProfiles ?? [])
    .map((p: any) => ({ ...p, monthly_stories: monthlyCounts[p.id] ?? 0 }))
    .sort((a: any, b: any) => b.monthly_stories - a.monthly_stories)
    .slice(0, 50);

  const profiles = allTimeProfiles ?? [];
  const top3 = profiles.slice(0, 3);
  const rest = profiles.slice(3);

  // Find current user rank
  const currentUserRank = user ? profiles.findIndex((p: any) => p.id === user.id) : -1;

  return (
    <main className="min-h-screen bg-ink-50 py-10 px-4 max-w-4xl mx-auto">
      <div className="eyebrow rule-gold text-saffron-600">Recognition</div>
      <h1 className="mt-3 font-serif text-3xl lg:text-4xl text-ink-900 mb-2">Not a contest — a thank-you.</h1>
      <p className="text-ink-500 mb-8">The contributors keeping India's heritage alive this season.</p>

      {/* Podium */}
      {top3.length >= 1 && (
        <section className="mb-10">
          <div className="flex items-end justify-center gap-4">
            {/* Reorder: 2nd, 1st, 3rd for podium visual */}
            {[top3[1], top3[0], top3[2]].map((profile: any, visualIdx) => {
              if (!profile) return <div key={visualIdx} className="flex-1 max-w-[160px]" />;
              const podiumRank = [2, 1, 3][visualIdx];
              const style = PODIUM_STYLES.find((s) => s.rank === podiumRank)!;
              return (
                <div key={profile.id} className="flex-1 max-w-[160px] flex flex-col items-center">
                  <div className={cn("w-16 h-16 rounded-full border-4 overflow-hidden mb-2", style.rank === 1 ? "border-gold-400" : style.rank === 2 ? "border-ink-300" : "border-saffron-400")}>
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt={profile.display_name ?? "Avatar"} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-teal-100 text-saffron-500 font-bold text-xl">
                        {(profile.display_name ?? profile.username ?? "?")[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                  <style.Icon className={cn(style.size, style.iconColor)} strokeWidth={1.5} />
                  <p className="text-sm font-semibold text-ink-900 text-center mt-1 leading-tight">
                    {profile.display_name ?? profile.username}
                  </p>
                  <p className={cn("text-xs mt-0.5", style.text)}>
                    {(profile.heritage_score ?? 0).toLocaleString()} pts
                  </p>
                  <div className={cn("w-full rounded-t-lg border mt-3", style.bg, style.height)} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tabs placeholder + full table */}
      <section>
        <div className="flex gap-2 mb-4">
          <button className="px-4 py-1.5 rounded-full text-sm font-medium bg-saffron-500 text-white">All Time</button>
          <Link href="#monthly" className="px-4 py-1.5 rounded-full text-sm font-medium bg-white border border-gray-200 text-gray-600 hover:border-saffron-500 hover:text-saffron-500">
            This Month
          </Link>
        </div>

        {/* All-time table */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-teal-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 w-12">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Member</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 hidden sm:table-cell">Role</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Score</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 hidden md:table-cell">Stories</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile: any, idx) => {
                const rank = idx + 1;
                const isCurrentUser = user && profile.id === user.id;
                return (
                  <tr
                    key={profile.id}
                    className={cn(
                      "border-b border-gray-100 last:border-0 transition-colors",
                      isCurrentUser ? "bg-teal-50" : "hover:bg-gray-50"
                    )}
                  >
                    <td className="px-4 py-3 text-gray-500 font-medium">
                      {rank <= 3 ? (
                        (() => {
                          const RankIcon = RANK_ICONS[rank - 1];
                          return <RankIcon className={cn("h-5 w-5", RANK_ICON_COLORS[rank - 1])} strokeWidth={1.75} />;
                        })()
                      ) : (
                        rank
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-teal-100 overflow-hidden flex-shrink-0">
                          {profile.avatar_url ? (
                            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-saffron-500 font-bold text-sm">
                              {(profile.display_name ?? profile.username ?? "?")[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className={cn("font-medium leading-tight", isCurrentUser ? "text-saffron-500" : "text-ink-900")}>
                            {profile.display_name ?? profile.username ?? "Anonymous"}
                            {isCurrentUser && <span className="ml-1 text-xs">(you)</span>}
                          </p>
                          {profile.username && (
                            <p className="text-xs text-gray-400">@{profile.username}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full", ROLE_COLORS[profile.role] ?? "bg-gray-100 text-gray-600")}>
                        {profile.role ?? "Explorer"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gold-500">
                      {(profile.heritage_score ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">
                      {profile.story_count ?? 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Current user callout if outside top 50 */}
        {user && currentUserRank === -1 && (
          <div className="mt-4 bg-teal-50 border border-teal-200 rounded-xl px-4 py-3 text-sm text-ink-900">
            You are not yet in the top 50. Keep contributing to earn your place!
          </div>
        )}

        {/* Monthly section */}
        <div id="monthly" className="mt-10">
          <h2 className="text-xl font-semibold text-ink-900 mb-4">This Month</h2>
          {monthlyRanked.length > 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-teal-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 w-12">#</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Member</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Stories this month</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyRanked.map((profile: any, idx: number) => {
                    const isCurrentUser = user && profile.id === user.id;
                    return (
                      <tr key={profile.id} className={cn("border-b border-gray-100 last:border-0", isCurrentUser && "bg-teal-50")}>
                        <td className="px-4 py-3 text-gray-500 font-medium">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-teal-100 overflow-hidden flex-shrink-0">
                              {profile.avatar_url ? (
                                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-saffron-500 font-bold text-sm">
                                  {(profile.display_name ?? profile.username ?? "?")[0].toUpperCase()}
                                </div>
                              )}
                            </div>
                            <p className={cn("font-medium text-sm", isCurrentUser ? "text-saffron-500" : "text-ink-900")}>
                              {profile.display_name ?? profile.username ?? "Anonymous"}
                              {isCurrentUser && <span className="ml-1 text-xs">(you)</span>}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-gold-500">
                          {profile.monthly_stories}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No points scored yet this season. The first contribution is yours for the taking.</p>
          )}
        </div>
      </section>
    </main>
  );
}
