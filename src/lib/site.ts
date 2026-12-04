/**
 * Site-wide settings. The name is a placeholder until the client decides on branding.
 * NEXT_PUBLIC_SITE_URL: set to the production domain on Vercel (falls back to the Vercel URL).
 */
export const siteConfig = {
  name: "店舗ナビ（仮）",
  /** Logo wordmark: `primary` in ink, `accent` in brand rose, `tagline` above it (see components/site/logo.tsx). */
  logo: { primary: "店舗", accent: "ナビ", tagline: "全国店舗検索ポータル" },
  tagline: "全国の店舗を都道府県・エリアから探せる",
  description:
    "全国の店舗を都道府県・エリア別に掲載。営業時間・料金・アクセスを比較して、目的のお店までスムーズにご案内します。",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  /** Flip to true (NEXT_PUBLIC_INDEXABLE=true) only at public launch. */
  indexable: process.env.NEXT_PUBLIC_INDEXABLE === "true",
} as const;
