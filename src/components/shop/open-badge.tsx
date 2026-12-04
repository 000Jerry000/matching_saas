"use client";

import { isOpenAt, type HoursRow } from "@/lib/hours";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";

export function OpenBadge({ hours, className }: { hours: HoursRow[]; className?: string }) {
  const now = useNow();
  if (!now) return <span className={cn("inline-block h-5 w-12", className)} aria-hidden />;
  const open = isOpenAt(hours, now);
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 text-[11px] font-bold",
        open ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {open ? "営業中" : "営業時間外"}
    </span>
  );
}
