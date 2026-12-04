import type { MetadataRoute } from "next";
import { getAllShopSummaries, getGeoTree } from "@/lib/queries";
import { siteConfig } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tree, shops] = await Promise.all([getGeoTree(), getAllShopSummaries()]);
  const url = (path: string) => new URL(path, siteConfig.url).toString();
  const prefs = tree.flatMap((r) => r.prefectures).filter((p) => p.shopCount > 0);
  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    ...["/ranking", "/new", "/coupons", "/search"].map((p) => ({ url: url(p), changeFrequency: "daily" as const, priority: 0.6 })),
    ...prefs.map((p) => ({ url: url(`/${p.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...prefs.flatMap((p) =>
      p.areas.filter((a) => a.shopCount > 0).map((a) => ({ url: url(`/${p.slug}/${a.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ),
    ...shops.map((s) => ({ url: url(`/shop/${s.slug}`), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
