export const yen = (n: number | null | undefined) => (n == null ? "—" : `${n.toLocaleString("ja-JP")}円`);

export const priceFrom = (n: number | null | undefined) => (n == null ? "料金はお問い合わせください" : `${yen(n)}〜`);

/** "2026年12月4日" in JST, independent of server timezone. */
export const jaDate = (d: Date | string) =>
  new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", year: "numeric", month: "long", day: "numeric" }).format(
    typeof d === "string" ? new Date(d) : d,
  );

/** "12/04" in JST */
export const shortDate = (d: Date | string) =>
  new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", month: "2-digit", day: "2-digit" }).format(
    typeof d === "string" ? new Date(d) : d,
  );

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export const googleMapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;

export const PLAN_LABEL = { premium: "プレミアム", standard: "スタンダード", free: "無料" } as const;
