// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";

async function getUsers(supabase: any, search?: string) {
  let query = (supabase as any)
    .from("profiles")
    .select("id, display_name, avatar_url, bio, role, is_admin, heritage_score, created_at")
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
          <p className="text-sm text-teal-700/70 mt-1">{users.length} users</p>
        </div>
      </div>

      {/* Search */}
      <form method="get" className="flex gap-2">
        <input
          name="search"
          defaultValue={searchParams.search}
          placeholder="Search by name..."
          className="flex-1 max-w-xs px-3 py-2 text-sm border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron-500 bg-white"
          style={{ "--tw-ring-color": "#EA580C" } as any}
        />
        <button
          type="submit"
          className="px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
        >
          Search
        </button>
      </form>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-teal-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-teal-50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  User
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Role
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Heritage Score
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Admin
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-50">
              {users.map((user: any) => {
                const rm = roleMeta[user.role] ?? { label: user.role, color: "bg-gray-100 text-gray-700" };
                return (
                  <tr key={user.id} className="hover:bg-teal-50/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-saffron-400 to-maroon-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, #EA580C, #9F1239)" }}>
                          {(user.display_name ?? "U")[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-teal-900">
                            {user.display_name ?? "Anonymous"}
                          </div>
                          <div className="text-xs text-teal-700/50 truncate max-w-[180px]">
                            {user.bio ?? "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rm.color}`}>
                        {rm.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-teal-800">
                        {user.heritage_score ?? 0}
                      </span>
                      <span className="text-xs text-teal-600 ml-1">pts</span>
                    </td>
                    <td className="px-4 py-3">
                      {user.is_admin ? (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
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
