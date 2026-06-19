// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import {
  AlertTriangle, Plus, ScrollText, MessageSquare, CheckCircle2,
  Users, Clock, Check, X, type LucideIcon,
} from "lucide-react";

async function getCorrections(supabase: any, status: string) {
  const query = (supabase as any)
    .from("corrections")
    .select(
      `id, correction_type, description, status, created_at,
       stories(id, title, slug),
       profiles(display_name)`
    )
    .order("created_at", { ascending: false });

  if (status !== "all") query.eq("status", status);
  const { data } = await query.limit(50);
  return data ?? [];
}

export default async function AdminCorrectionsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const supabase = await createServerSupabase();
  const activeStatus = searchParams.status ?? "pending";
  const corrections = await getCorrections(supabase, activeStatus);

  const tabs = [
    { value: "pending", label: "Pending" },
    { value: "accepted", label: "Accepted" },
    { value: "rejected", label: "Rejected" },
    { value: "all", label: "All" },
  ];

  const typeMeta: Record<string, { icon: LucideIcon; label: string }> = {
    factual_error: { icon: AlertTriangle, label: "Factual Error" },
    additional_info: { icon: Plus, label: "Additional Info" },
    source_needed: { icon: ScrollText, label: "Source Needed" },
    other: { icon: MessageSquare, label: "Other" },
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Content</p>
        <h1 className="text-2xl font-serif text-teal-900 mt-1">Corrections Queue</h1>
        <p className="text-sm text-teal-700/70 mt-1">
          Community-submitted corrections and feedback
        </p>
      </div>

      <div className="flex gap-1 bg-teal-50 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <a
            key={tab.value}
            href={`/admin/corrections?status=${tab.value}`}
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

      {corrections.length === 0 ? (
        <div className="text-center py-16 text-teal-700/50">
          <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-teal-300" strokeWidth={1.5} />
          <p>No {activeStatus} corrections</p>
        </div>
      ) : (
        <div className="space-y-3">
          {corrections.map((c: any) => {
            const meta = typeMeta[c.correction_type] ?? { icon: MessageSquare, label: c.correction_type };
            const MetaIcon = meta.icon;
            return (
              <div
                key={c.id}
                className="bg-white rounded-xl border border-teal-100 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <MetaIcon className="h-4 w-4 text-teal-600" strokeWidth={1.75} />
                      <span className="text-sm font-semibold text-teal-900">{meta.label}</span>
                      {c.status === "pending" && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                          Pending
                        </span>
                      )}
                      {c.status === "accepted" && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                          Accepted
                        </span>
                      )}
                      {c.status === "rejected" && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                          Rejected
                        </span>
                      )}
                    </div>

                    {c.stories && (
                      <div className="text-xs text-teal-600 mb-2">
                        Story:{" "}
                        <a
                          href={`/stories/${c.stories.slug}`}
                          target="_blank"
                          className="underline hover:text-teal-800"
                        >
                          {c.stories.title}
                        </a>
                      </div>
                    )}

                    <p className="text-sm text-teal-800/80 bg-teal-50 rounded-lg p-3">
                      {c.description}
                    </p>

                    <div className="flex items-center gap-3 mt-2 text-xs text-teal-700/50">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {c.profiles?.display_name ?? "Anonymous"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {new Date(c.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {c.status === "pending" && (
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button className="inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-green-600 text-white hover:bg-green-700 transition-colors">
                        <Check className="h-3.5 w-3.5" strokeWidth={2} /> Accept
                      </button>
                      <button className="inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                        <X className="h-3.5 w-3.5" strokeWidth={2} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
