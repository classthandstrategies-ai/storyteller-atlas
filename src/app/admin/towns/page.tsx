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
          <h1 className="mt-1 font-serif text-2xl text-teal-900">
            Town Manager
          </h1>
          <p className="mt-1 text-sm text-teal-700/70">
            {towns.length} towns mapped
          </p>
        </div>
        <a
          href="/contribute/town"
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm text-white transition-colors hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2} /> Add Town
        </a>
      </div>

      <form method="get" className="flex gap-2">
        <input
          name="search"
          defaultValue={searchParams.search}
          placeholder="Search by name or state..."
          className="max-w-xs flex-1 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm text-white hover:bg-teal-700"
        >
          <Search className="h-4 w-4" strokeWidth={2} /> Search
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-teal-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-teal-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Town
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  State / District
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Stories
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Coords
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Verified
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-teal-700/70">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-50">
              {towns.map((town: any) => (
                <tr
                  key={town.id}
                  className="transition-colors hover:bg-teal-50/40"
                >
                  <td className="px-4 py-3 font-medium text-teal-900">
                    {town.name}
                  </td>
                  <td className="px-4 py-3 text-teal-700/70">
                    {town.state}
                    {town.district && (
                      <span className="text-teal-500/70">
                        {" "}
                        · {town.district}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-teal-800">
                      {town.stories?.[0]?.count ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-teal-700/50">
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
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                        <Check className="h-3 w-3" strokeWidth={2.5} /> Verified
                      </span>
                    ) : (
                      <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                        Unverified
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <a
                        href={`/towns/${town.id}`}
                        target="_blank"
                        className="rounded bg-teal-50 px-2 py-1 text-xs text-teal-700 hover:bg-teal-100"
                      >
                        View
                      </a>
                      {!town.is_verified && (
                        <button className="rounded bg-green-50 px-2 py-1 text-xs text-green-700 hover:bg-green-100">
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
