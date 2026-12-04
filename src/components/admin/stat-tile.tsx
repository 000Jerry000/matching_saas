import { ArrowDownRight, ArrowUpRight } from "lucide-react";

/** Stat tile: label · value · optional delta vs a named period (up = good here). */
export function StatTile({ label, value, delta, note }: { label: string; value: number; delta?: { pct: number; vs: string }; note?: string }) {
  const up = (delta?.pct ?? 0) >= 0;
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value.toLocaleString()}</p>
      {delta && (
        <p className={`mt-1 inline-flex items-center gap-0.5 text-xs font-medium ${up ? "text-emerald-700" : "text-red-700"}`}>
          {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
          {up ? "+" : ""}
          {delta.pct.toFixed(1)}%<span className="ml-1 font-normal text-muted-foreground">{delta.vs}</span>
        </p>
      )}
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}
