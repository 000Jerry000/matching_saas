"use client";

import { useEffect, useState } from "react";

/**
 * Current time, available only after hydration (null during SSR/prerender), refreshed every minute.
 * Keeps cached/prerendered pages free of time-dependent markup ("営業中" is computed in the browser).
 */
export function useNow(intervalMs = 60_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs]);
  return now;
}
