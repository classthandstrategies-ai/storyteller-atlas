import { ShieldCheck, Sparkles } from "lucide-react";
import { computeProvenance, TIER_COLOR, type ProvenanceInput } from "@/lib/provenance";

/**
 * Truth Ledger sidebar card. Renders a confidence meter for documented
 * stories and an "oral tradition" framing for legends (no score — a legend
 * is cultural memory, not a weak fact).
 */
export default function ProvenancePanel({ input }: { input: ProvenanceInput }) {
  const p = computeProvenance(input);
  const color = TIER_COLOR[p.tier];
  const isLegend = p.tier === "legend";
  const pct = Math.round(p.score * 100);

  return (
    <div className="rounded-xl bg-card p-5 card-engraved">
      <div className="eyebrow text-saffron-600">Provenance</div>

      <div className="mt-3 flex items-center gap-2.5">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: color + "1A", color }}
        >
          {isLegend ? (
            <Sparkles className="h-5 w-5" strokeWidth={1.75} />
          ) : (
            <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
          )}
        </span>
        <div className="min-w-0">
          <div className="font-serif text-base text-ink-900">{p.label}</div>
          <div className="text-xs text-ink-400">
            {isLegend
              ? "Living legend"
              : `${input.sourceCount} source${input.sourceCount !== 1 ? "s" : ""}` +
                (input.confirms > 0 ? ` · ${input.confirms} confirmed` : "")}
          </div>
        </div>
      </div>

      {!isLegend && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-ink-200">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: color }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] uppercase tracking-wider text-ink-400">
            <span>Confidence</span>
            <span style={{ color }}>{pct}%</span>
          </div>
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-ink-500">{p.blurb}</p>

      {input.disputes > 0 && (
        <p className="mt-2 text-xs font-medium text-maroon-600">
          {input.disputes} dispute{input.disputes !== 1 ? "s" : ""} flagged — under review.
        </p>
      )}
    </div>
  );
}
