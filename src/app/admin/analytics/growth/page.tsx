// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import GrowthCharts from "./GrowthCharts";
import {
  Library,
  Users,
  TrendingUp,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

async function getGrowthData(supabase: any) {
  // Get stories per month for last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [{ data: stories }, { data: users }] = await Promise.all([
    (supabase as any)
      .from("stories")
      .select("created_at, status")
      .gte("created_at", sixMonthsAgo.toISOString())
      .order("created_at"),
    (supabase as any)
      .from("profiles")
      .select("created_at")
      .gte("created_at", sixMonthsAgo.toISOString())
      .order("created_at"),
  ]);

  // Aggregate by month
  const monthMap: Record<
    string,
    { stories: number; users: number; published: number }
  > = {};

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  (stories ?? []).forEach((s: any) => {
    const d = new Date(s.created_at);
    const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
    if (!monthMap[key]) monthMap[key] = { stories: 0, users: 0, published: 0 };
    monthMap[key].stories++;
    if (s.status === "published" || s.status === "featured")
      monthMap[key].published++;
  });

  (users ?? []).forEach((u: any) => {
    const d = new Date(u.created_at);
    const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
    if (!monthMap[key]) monthMap[key] = { stories: 0, users: 0, published: 0 };
    monthMap[key].users++;
  });

  const chartData = Object.entries(monthMap).map(([month, v]) => ({
    month,
    ...v,
  }));

  return {
    chartData,
    totalStories: stories?.length ?? 0,
    totalUsers: users?.length ?? 0,
  };
}

export default async function GrowthAnalyticsPage() {
  const supabase = await createServerSupabase();
  const { chartData, totalStories, totalUsers } = await getGrowthData(supabase);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Analytics</p>
        <h1 className="mt-1 font-serif text-2xl text-teal-900">
          Growth Analytics
        </h1>
        <p className="mt-1 text-sm text-teal-700/70">
          Platform growth over the last 6 months
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {(
          [
            { label: "New Stories (6mo)", value: totalStories, icon: Library },
            { label: "New Users (6mo)", value: totalUsers, icon: Users },
            {
              label: "Avg Stories/Month",
              value: Math.round(totalStories / 6),
              icon: TrendingUp,
            },
            {
              label: "Avg Users/Month",
              value: Math.round(totalUsers / 6),
              icon: BarChart3,
            },
          ] as { label: string; value: number; icon: LucideIcon }[]
        ).map((m) => (
          <div key={m.label} className="card-engraved p-5">
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <m.icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div className="text-3xl font-bold text-teal-900">{m.value}</div>
            <div className="mt-1 text-xs text-teal-700/60">{m.label}</div>
          </div>
        ))}
      </div>

      <GrowthCharts data={chartData} />
    </div>
  );
}
