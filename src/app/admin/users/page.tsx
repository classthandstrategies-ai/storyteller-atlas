// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";

async function getUsers(supabase: any, search?: string) {
  let query = (supabase as any)
    .from("profiles")
    .select(
      "id, display_name, avatar_url, bio, role, is_admin, heritage_score, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (search) {
    query = query.ilike("display_name", `%${search}%`);
  }

  const { data } = await query;
  return data ?? [];
}

const roleMeta: Record<string, { label: string; color: string }> = {
  explorer: { label: "Explorer", color: "bg-blue-100 text-blue-700" },
  storyteller: { label: "Storyteller", color: "bg-green-100 text-green-700" },
  curator: { label: "Curator", color: "bg-purple-100 text-purple-700" },
  guardian: { label: "Guardian", color: "bg-teal-100 text-teal-800" },
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { search?: string };
}) {
  const supabase = await createServerSupabase();
  const users = await getUsers(supabase, searchParams.search);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-teal-900">User Directory</h1>
          <p className="mt-1 text-sm text-teal-700/70">{users.length} users</p>
        </div>
      </div>

      {/* Search */}
      <form method="get" className="flex gap-2">
        <input
          name="search"
          defaultValue={searchParams.search}
          placeholder="Search by name..."
          className="max-w-xs flex-1 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
          style={{ "--tw-ring-color": "#EA580C" } as any}
        />
        <button
          type="submit"
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm text-white transition-colors hover:bg-teal-700"
        >
          Search
        </button>
      </form>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-teal-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-teal-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Heritage Score
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Admin
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-50">
              {users.map((user: any) => {
                const rm = roleMeta[user.role] ?? {
                  label: user.role,
                  color: "bg-gray-100 text-gray-700",
                };
                return (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-teal-50/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-saffron-400 to-maroon-500 text-xs font-bold text-white"
                          style={{
                            background:
                              "linear-gradient(135deg, #EA580C, #9F1239)",
                          }}
                        >
                          {(user.display_name ?? "U")[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-teal-900">
                            {user.display_name ?? "Anonymous"}
                          </div>
                          <div className="max-w-[180px] truncate text-xs text-teal-700/50">
                            {user.bio ?? "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${rm.color}`}
                      >
                        {rm.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-teal-800">
                        {user.heritage_score ?? 0}
                      </span>
                      <span className="ml-1 text-xs text-teal-600">pts</span>
                    </td>
                    <td className="px-4 py-3">
                      {user.is_admin ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          Admin
                        </span>
                      ) : (
                        <span className="text-teal-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-teal-700/50">
                      {new Date(user.created_at).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
