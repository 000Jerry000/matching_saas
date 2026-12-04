"use client";

import dynamic from "next/dynamic";

/** Leaflet touches `window` on import, so the map is browser-only. */
export const LazyShopMap = dynamic(() => import("./shop-map"), {
  ssr: false,
  loading: () => <div className="flex h-full min-h-48 items-center justify-center bg-muted text-xs text-muted-foreground">地図を読み込み中…</div>,
});
