import { createServerSupabase } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { Award } from "lucide-react";
import { JoinChallengeButton } from "./_components/JoinChallengeButton";

function formatCountdown(endDate: string): string {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return days + "d " + hours + "h left";
  return hours + "h left";
}

const TYPE_COLORS: Record<string, string> = {
  writing: "bg-blue-100 text-blue-700",
  verification: "bg-green-100 text-green-700",
  exploration: "bg-purple-100 text-purple-700",
  photography: "bg-pink-100 text-pink-700",
};

export default async function ChallengesPage() {
  const supabase = await createServerSupabase();
  const now = new Date().toISOString();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: activeChallenges }, { data: pastChallenges }, { data: userParticipations }] =
    await Promise.all([
      supabase
        .from("challenges")
        .select("*, badge:badges(id, name, icon, rarity)")
        .eq("is_active", true)
        .gt("end_date", now)
        .order("end_date", { ascending: true }),
      supabase
        .from("challenges")
        .select("*, badge:badges(id, name, icon, rarity)")
        .or("is_active.eq.false,end_date.lte." + now)
        .order("end_date", { ascending: false })
        .limit(10),
      user
        ? supabase
            .from("challenge_participants")
            .select("challenge_id, progress, completed")
            .eq("user_id", user.id)
        : Promise.resolve({ data: [] }),
    ]);

  const participationMap: Record<string, { progress: number; completed: boolean }> = {};
  (userParticipations ?? []).forEach((p: any) => {
    participationMap[p.challenge_id] = { progress: p.progress ?? 0, completed: p.completed ?? false };
  });

  return (
    <main className="min-h-screen bg-ink-50 py-10 px-4 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-ink-900 mb-2">Preserve, together.</h1>
      <p className="text-gray-500 mb-8">Community goals that grow the Atlas — pick one and add to it.</p>

      {/* Active challenges */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold text-ink-900 mb-4">Active Challenges</h2>
        {activeChallenges && activeChallenges.length > 0 ? (
          <div className="space-y-4">
            {activeChallenges.map((challenge: any) => {
              const participation = participationMap[challenge.id];
              const progressPct = participation && challenge.target_count
                ? Math.min(100, Math.round((participation.progress / challenge.target_count) * 100))
                : 0;
              const joined = !!participation;

              return (
                <div key={challenge.id} className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-ink-900">{challenge.title}</h3>
                        {challenge.challenge_type && (
                          <span className={cn("text-xs px-2 py-0.5 rounded-full", TYPE_COLORS[challenge.challenge_type] ?? "bg-gray-100 text-gray-600")}>
                            {challenge.challenge_type}
                          </span>
                        )}
                        {participation?.completed && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">Completed!</span>
                        )}
                      </div>
                      {challenge.description && (
                        <p className="text-sm text-gray-600 mt-1">{challenge.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 flex-wrap text-xs text-gray-500">
                        {challenge.target_count && (
                          <span>Goal: {challenge.target_count} {challenge.challenge_type ?? "actions"}</span>
                        )}
                        {challenge.end_date && (
                          <span className={cn(
                            "font-medium",
                            formatCountdown(challenge.end_date).includes("h left") && !formatCountdown(challenge.end_date).includes("d")
                              ? "text-red-600"
                              : "text-saffron-500"
                          )}>
                            {formatCountdown(challenge.end_date)}
                          </span>
                        )}
                      </div>
                      {joined && challenge.target_count && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                            <span>Your progress</span>
                            <span>{participation.progress ?? 0} / {challenge.target_count}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2">
                            <div className="bg-saffron-500 h-2 rounded-full transition-all" style={{ width: progressPct + "%" }} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-3 shrink-0">
                      {challenge.badge && (
                        <div className="flex flex-col items-center gap-1 p-2 bg-teal-50 rounded-xl border border-teal-200">
                          {challenge.badge.icon ? (
                            <span className="text-xl">{challenge.badge.icon}</span>
                          ) : (
                            <Award className="h-5 w-5 text-teal-600" strokeWidth={1.5} />
                          )}
                          <span className="text-xs text-center text-gray-600 max-w-[60px] leading-tight">{challenge.badge.name}</span>
                        </div>
                      )}
                      {user && (
                        <JoinChallengeButton challengeId={challenge.id} joined={joined} completed={participation?.completed ?? false} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-400 text-sm py-8 text-center">No active challenges right now. Check back soon!</p>
        )}
      </section>

      {/* Past challenges */}
      {pastChallenges && pastChallenges.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-ink-900 mb-4">Past Challenges</h2>
          <div className="space-y-2">
            {pastChallenges.map((challenge: any) => (
              <div key={challenge.id} className="bg-white border border-gray-100 rounded-xl px-5 py-3 flex items-center justify-between opacity-70">
                <div>
                  <p className="font-medium text-ink-900 text-sm">{challenge.title}</p>
                  {challenge.end_date && (
                    <p className="text-xs text-gray-400">
                      Ended {new Date(challenge.end_date).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                    </p>
                  )}
                </div>
                {challenge.badge && (
                  challenge.badge.icon ? (
                    <span className="text-xl" title={challenge.badge.name}>{challenge.badge.icon}</span>
                  ) : (
                    <span title={challenge.badge.name}><Award className="h-5 w-5 text-teal-600" strokeWidth={1.5} /></span>
                  )
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
