"use client";

import { useState, useTransition } from "react";
import { CheckCircle, XCircle, ShieldCheck } from "lucide-react";
import {
  submitVerification,
  getVerifications,
} from "@/server/actions/community";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface Verification {
  id: string;
  vote: "confirm" | "dispute";
  reason?: string;
  voter: { full_name: string; avatar_url?: string };
}

interface VerificationCounts {
  confirms: number;
  disputes: number;
  total: number;
}

interface VerificationPanelProps {
  storyId: string;
  className?: string;
}

export function VerificationPanel({
  storyId,
  className,
}: VerificationPanelProps) {
  const [isPending, startTransition] = useTransition();
  const [userVote, setUserVote] = useState<"confirm" | "dispute" | null>(null);
  const [optimisticCounts, setOptimisticCounts] =
    useState<VerificationCounts | null>(null);

  const { data, refetch } = useQuery({
    queryKey: ["verifications", storyId],
    queryFn: async () => {
      const result = await getVerifications(storyId);
      return result;
    },
  });

  const verifications: Verification[] =
    (data?.verifications as Verification[]) || [];
  const counts: VerificationCounts = optimisticCounts ??
    (data?.counts as VerificationCounts) ?? {
      confirms: 0,
      disputes: 0,
      total: 0,
    };

  const { confirms, disputes, total } = counts;
  const confirmRatio = total > 0 ? confirms / total : 0;
  const isCommunityVerified = confirmRatio > 0.7 && total >= 5;

  const handleVote = (vote: "confirm" | "dispute") => {
    if (userVote === vote) return;
    startTransition(async () => {
      // Optimistic update
      const delta = userVote
        ? vote === "confirm"
          ? { confirms: +1, disputes: -1 }
          : { confirms: -1, disputes: +1 }
        : vote === "confirm"
          ? { confirms: +1, disputes: 0 }
          : { confirms: 0, disputes: +1 };
      setOptimisticCounts({
        confirms: confirms + delta.confirms,
        disputes: disputes + delta.disputes,
        total: userVote ? total : total + 1,
      });
      setUserVote(vote);

      await submitVerification(storyId, vote);
      await refetch();
      setOptimisticCounts(null);
    });
  };

  const displayedVerifiers = verifications
    .filter((v) => v.vote === "confirm")
    .slice(0, 5);

  return (
    <div
      className={cn(
        "space-y-4 rounded-xl border border-teal-200 bg-teal-50/40 p-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink-900">
          Community Verification
        </h3>
        {isCommunityVerified && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Community Verified
          </span>
        )}
      </div>

      {/* Meter bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-teal-700">
          <span>{confirms} confirmed</span>
          <span>{disputes} disputed</span>
        </div>
        <div className="flex h-2.5 overflow-hidden rounded-full bg-teal-100">
          {total > 0 ? (
            <>
              <div
                className="h-full rounded-l-full bg-green-500 transition-all duration-500"
                style={{ width: `${confirmRatio * 100}%` }}
              />
              <div
                className="h-full rounded-r-full bg-red-400 transition-all duration-500"
                style={{ width: `${(1 - confirmRatio) * 100}%` }}
              />
            </>
          ) : (
            <div className="h-full w-full rounded-full bg-teal-200" />
          )}
        </div>
        {total > 0 && (
          <p className="text-center text-xs text-teal-600">
            {total} vote{total !== 1 ? "s" : ""} cast
          </p>
        )}
      </div>

      {/* Vote buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => handleVote("confirm")}
          disabled={isPending}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-semibold transition-all",
            userVote === "confirm"
              ? "border-green-600 bg-green-600 text-white"
              : "border-teal-200 bg-white text-green-700 hover:border-green-300 hover:bg-green-50"
          )}
        >
          <CheckCircle className="h-4 w-4" />
          Confirm
        </button>
        <button
          onClick={() => handleVote("dispute")}
          disabled={isPending}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-semibold transition-all",
            userVote === "dispute"
              ? "border-red-500 bg-red-500 text-white"
              : "border-teal-200 bg-white text-red-600 hover:border-red-300 hover:bg-red-50"
          )}
        >
          <XCircle className="h-4 w-4" />
          Dispute
        </button>
      </div>

      {/* Verified by */}
      {displayedVerifiers.length > 0 && (
        <div className="pt-1">
          <p className="mb-2 text-xs text-teal-600">Confirmed by:</p>
          <div className="flex flex-wrap gap-1.5">
            {displayedVerifiers.map((v, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2 py-0.5 text-xs text-ink-900"
              >
                {v.voter?.avatar_url ? (
                  <img
                    src={v.voter.avatar_url}
                    alt=""
                    className="h-3.5 w-3.5 rounded-full"
                  />
                ) : (
                  <span className="inline-block h-3.5 w-3.5 rounded-full bg-saffron-200" />
                )}
                {v.voter?.full_name?.split(" ")[0] ?? "Anonymous"}
              </span>
            ))}
            {confirms > 5 && (
              <span className="self-center text-xs text-teal-600">
                +{confirms - 5} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
