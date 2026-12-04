"use client";

export type ClickType = "tel" | "web" | "map";

/** Fire-and-forget click tracking that survives navigation (tel:, external links). */
export function trackClick(shopId: number, type: ClickType) {
  const body = JSON.stringify({ shopId, type, page: window.location.pathname });
  try {
    if (navigator.sendBeacon?.(`/api/track`, new Blob([body], { type: "application/json" }))) return;
  } catch {
    // fall through to fetch
  }
  void fetch("/api/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
}
