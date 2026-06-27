// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import { GrowthChart } from "./GrowthChart";
import {
  Library,
  Clock,
  Users,
  Building2,
  Pencil,
  Settings,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

async function getAdminStats(supabase: any) {
  const [
    { count: totalStories },
    { count: pendingStories },
    { count: totalUsers },
    { count: totalTowns },
    { data: recentActivity },
  ] = await Promise.all([
    (supabase as any)
      .from("stories")
      .select("*", { count: "exact", head: true }),
    (supabase as any)
      .from("stories")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    (supabase as any)
      .from("profiles")
      .select("*", { count: "exact", head: true }),
    (supabase as any).from("towns").select("*", { count: "exact", head: true }),
    (supabase as any)
      .from("stories")
      .select("id, title, status, created_at, profiles(display_name)")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  return {
    totalStories,
    pendingStories,
    totalUsers,
    totalTowns,
    recentActivity,
  };
}

// Generate mock growth data for chart
function generateGrowthData() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  return months.map((m, i) => ({
    month: m,
    stories: 12 + i * 8 + Math.floor(Math.random() * 5),
    users: 20 + i * 12 + Math.floor(Math.random() * 8),
  }));
}

export default async function AdminDashboard() {
  const supabase = await createServerSupabase();
  const {
    totalStories,
    pendingStories,
    totalUsers,
    totalTowns,
    recentActivity,
  } = await getAdminStats(supabase);

  const metrics: {
    label: string;
    value: number;
    icon: LucideIcon;
    color: string;
  }[] = [
    {
      label: "Total Stories",
      value: totalStories ?? 0,
      icon: Library,
      color: "#EA580C",
    },
    {
      label: "Pending Review",
      value: pendingStories ?? 0,
      icon: Clock,
      color: "#DC2626",
    },
    {
      label: "Registered Users",
      value: totalUsers ?? 0,
      icon: Users,
      color: "#16A34A",
    },
    {
      label: "Towns Mapped",
      value: totalTowns ?? 0,
      icon: Building2,
      color: "#7C3AED",
    },
  ];

  const growthData = generateGrowthData();

  const statusColors: Record<string, string> = {
    published: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    draft: "bg-gray-100 text-gray-600",
    rejected: "bg-red-100 text-red-600",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="eyebrow">Admin Overview</p>
        <h1 className="mt-1 font-serif text-2xl text-teal-900">Dashboard</h1>
        <p className="mt-1 text-sm text-teal-700/70">
          Heritage Atlas — Admin Overview
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="card-engraved p-5">
            <div className="mb-3 flex items-center justify-between">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${m.color}14`, color: m.color }}
              >
                <m.icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white"
                style={{ backgroundColor: m.color }}
              >
                live
              </span>
            </div>
            <div className="text-3xl font-bold text-teal-900">{m.value}</div>
            <div className="mt-1 text-xs text-teal-700/60">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Growth Chart */}
        <div className="card-engraved p-5 lg:col-span-2">
          <h2 className="mb-4 font-serif text-lg text-teal-900">
            Platform Growth
          </h2>
          <GrowthChart data={growthData} />
        </div>

        {/* Quick Actions */}
        <div className="card-engraved p-5">
          <h2 className="mb-4 font-serif text-lg text-teal-900">
            Quick Actions
          </h2>
          <div className="space-y-2">
            {(
              [
                {
                  href: "/admin/stories",
                  label: "Review Story Queue",
                  icon: Library,
                  badge: pendingStories,
                },
                {
                  href: "/admin/corrections",
                  label: "Check Corrections",
                  icon: Pencil,
                },
                {
                  href: "/admin/data-engine",
                  label: "Import Data",
                  icon: Settings,
                },
                { href: "/admin/users", label: "Manage Users", icon: Users },
                {
                  href: "/admin/towns",
                  label: "Verify Towns",
                  icon: Building2,
                },
              ] as {
                href: string;
                label: string;
                icon: LucideIcon;
                badge?: number;
              }[]
            ).map((action) => (
              <a
                key={action.href}
                href={action.href}
                className="group flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-teal-50"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-teal-800">
                  <action.icon
                    className="h-4 w-4 text-teal-500"
                    strokeWidth={1.75}
                  />
                  {action.label}
                </span>
                {action.badge ? (
                  <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white">
                    {action.badge}
                  </span>
                ) : (
                  <ArrowRight
                    className="h-4 w-4 text-teal-400 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                  />
                )}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card-engraved p-5">
        <h2 className="mb-4 font-serif text-lg text-teal-900">
          Recent Activity
        </h2>
        {!recentActivity?.length ? (
          <p className="py-8 text-center text-sm text-teal-700/50">
            No activity yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-teal-100">
                  <th className="py-2 pr-4 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/60">
                    Story
                  </th>
                  <th className="py-2 pr-4 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/60">
                    Author
                  </th>
                  <th className="py-2 pr-4 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/60">
                    Status
                  </th>
                  <th className="py-2 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/60">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((story: any) => (
                  <tr
                    key={story.id}
                    className="border-b border-teal-50 hover:bg-teal-50/50"
                  >
                    <td className="max-w-[200px] truncate py-2.5 pr-4 font-medium text-teal-900">
                      {story.title}
                    </td>
                    <td className="py-2.5 pr-4 text-teal-700/70">
                      {story.profiles?.display_name ?? "—"}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          statusColors[story.status] ??
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {story.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-xs text-teal-700/50">
                      {new Date(story.created_at).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
