// @ts-nocheck
import { createServerSupabase } from "@/lib/supabase/server";
import {
  AlertTriangle,
  Plus,
  ScrollText,
  MessageSquare,
  CheckCircle2,
  Users,
  Clock,
  Check,
  X,
  type LucideIcon,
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
        <h1 className="mt-1 font-serif text-2xl text-teal-900">
          Corrections Queue
        </h1>
        <p className="mt-1 text-sm text-teal-700/70">
          Community-submitted corrections and feedback
        </p>
      </div>

      <div className="flex w-fit gap-1 rounded-lg bg-teal-50 p-1">
        {tabs.map((tab) => (
          <a
            key={tab.value}
            href={`/admin/corrections?status=${tab.value}`}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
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
        <div className="py-16 text-center text-teal-700/50">
          <CheckCircle2
            className="mx-auto mb-3 h-10 w-10 text-teal-300"
            strokeWidth={1.5}
          />
          <p>No {activeStatus} corrections</p>
        </div>
      ) : (
        <div className="space-y-3">
          {corrections.map((c: any) => {
            const meta = typeMeta[c.correction_type] ?? {
              icon: MessageSquare,
              label: c.correction_type,
            };
            const MetaIcon = meta.icon;
            return (
              <div
                key={c.id}
                className="rounded-xl border border-teal-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <MetaIcon
                        className="h-4 w-4 text-teal-600"
                        strokeWidth={1.75}
                      />
                      <span className="text-sm font-semibold text-teal-900">
                        {meta.label}
                      </span>
                      {c.status === "pending" && (
                        <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                          Pending
                        </span>
                      )}
                      {c.status === "accepted" && (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                          Accepted
                        </span>
                      )}
                      {c.status === "rejected" && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                          Rejected
                        </span>
                      )}
                    </div>

                    {c.stories && (
                      <div className="mb-2 text-xs text-teal-600">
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

                    <p className="rounded-lg bg-teal-50 p-3 text-sm text-teal-800/80">
                      {c.description}
                    </p>

                    <div className="mt-2 flex items-center gap-3 text-xs text-teal-700/50">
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
                    <div className="flex flex-shrink-0 flex-col gap-2">
                      <button className="inline-flex items-center justify-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-xs text-white transition-colors hover:bg-green-700">
                        <Check className="h-3.5 w-3.5" strokeWidth={2} /> Accept
                      </button>
                      <button className="inline-flex items-center justify-center gap-1.5 rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-100">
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
