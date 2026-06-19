// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import { Plus, Search, Check } from "lucide-react";

async function getTowns(supabase: any, search?: string) {
  let query = (supabase as any)
    .from("towns")
    .select(
      "id, name, state, district, is_verified, latitude, longitude, created_at, stories(count)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (search) {
    query = query.or(`name.ilike.%${search}%,state.ilike.%${search}%`);
  }

  const { data } = await query;
  return data ?? [];
}

export default async function AdminTownsPage({
  searchParams,
}: {
  searchParams: { search?: string };
}) {
  const supabase = await createServerSupabase();
  const towns = await getTowns(supabase, searchParams.search);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">Towns</p>
          <h1 className="text-2xl font-serif text-teal-900 mt-1">Town Manager</h1>
          <p className="text-sm text-teal-700/70 mt-1">{towns.length} towns mapped</p>
        </div>
        <a
          href="/contribute/town"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
        >
          <Plus className="h-4 w-4" strokeWidth={2} /> Add Town
        </a>
      </div>

      <form method="get" className="flex gap-2">
        <input
          name="search"
          defaultValue={searchParams.search}
          placeholder="Search by name or state..."
          className="flex-1 max-w-xs px-3 py-2 text-sm border border-teal-200 rounded-lg focus:outline-none focus:ring-2 bg-white"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700"
        >
          <Search className="h-4 w-4" strokeWidth={2} /> Search
        </button>
      </form>

      <div className="bg-white rounded-xl border border-teal-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-teal-50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Town
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  State / District
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Stories
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Coords
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Verified
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-teal-700/70 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-50">
              {towns.map((town: any) => (
                <tr key={town.id} className="hover:bg-teal-50/40 transition-colors">
                  <td className="px-4 py-3 font-medium text-teal-900">{town.name}</td>
                  <td className="px-4 py-3 text-teal-700/70">
                    {town.state}
                    {town.district && (
                      <span className="text-teal-500/70"> · {town.district}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-teal-800">
                      {town.stories?.[0]?.count ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-teal-700/50 font-mono">
                    {town.latitude && town.longitude ? (
                      <>
                        {parseFloat(town.latitude).toFixed(3)},{" "}
                        {parseFloat(town.longitude).toFixed(3)}
                      </>
                    ) : (
                      <span className="text-red-400">Missing</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {town.is_verified ? (
                      <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        <Check className="h-3 w-3" strokeWidth={2.5} /> Verified
                      </span>
                    ) : (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                        Unverified
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <a
                        href={`/towns/${town.id}`}
                        target="_blank"
                        className="text-xs px-2 py-1 rounded bg-teal-50 text-teal-700 hover:bg-teal-100"
                      >
                        View
                      </a>
                      {!town.is_verified && (
                        <button className="text-xs px-2 py-1 rounded bg-green-50 text-green-700 hover:bg-green-100">
                          Verify
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
