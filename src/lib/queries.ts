import "server-only";
import { and, asc, count, desc, eq, gte, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { areas, clickEvents, coupons, prefectures, regions, shops, tags } from "@/db/schema";
import type { HoursRow } from "./hours";

/** Cache tag for everything derived from shop data. Admin saves call updateTag(SHOPS_TAG). */
export const SHOPS_TAG = "shops";

export type ShopSummary = {
  id: number;
  slug: string;
  name: string;
  nameKana: string;
  genre: string;
  catchcopy: string | null;
  priceMin: number | null;
  plan: "free" | "standard" | "premium";
  publishedAt: string | null;
  prefSlug: string;
  prefName: string;
  areaSlug: string;
  areaName: string;
  nearestStation: string | null;
  accessNote: string | null;
  lat: number | null;
  lng: number | null;
  mainImage: string | null;
  tags: { slug: string; name: string }[];
  hours: HoursRow[];
  /** Phone/web/map taps in the last 30 days (popularity). */
  clicks30: number;
  hasCoupon: boolean;
  /** Published within the last 30 days. */
  isNew: boolean;
};

const PLAN_RANK = { premium: 2, standard: 1, free: 0 } as const;

/** Default "おすすめ順": paid plan first, then popularity. */
export function recommendedOrder(a: ShopSummary, b: ShopSummary) {
  return PLAN_RANK[b.plan] - PLAN_RANK[a.plan] || b.clicks30 - a.clicks30 || a.id - b.id;
}

/**
 * All published shops as lightweight summaries, cached and shared by every listing page.
 * At ~900 shops this is well under 1 MB and lets list/search pages filter in memory.
 */
export async function getAllShopSummaries(): Promise<ShopSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOPS_TAG);

  const [rows, clicks, couponRows] = await Promise.all([
    db.query.shops.findMany({
      where: eq(shops.status, "published"),
      columns: {
        id: true, slug: true, name: true, nameKana: true, genre: true, catchcopy: true, priceMin: true,
        plan: true, publishedAt: true, nearestStation: true, accessNote: true, lat: true, lng: true,
      },
      with: {
        prefecture: { columns: { slug: true, name: true } },
        area: { columns: { slug: true, name: true } },
        hours: { columns: { weekday: true, openTime: true, closeTime: true, closesNextDay: true } },
        images: { columns: { url: true }, where: (img, { eq }) => eq(img.isMain, true), limit: 1 },
        shopTags: { with: { tag: { columns: { slug: true, name: true, sort: true } } } },
      },
    }),
    db
      .select({ shopId: clickEvents.shopId, n: count() })
      .from(clickEvents)
      .where(gte(clickEvents.createdAt, sql`now() - interval '30 days'`))
      .groupBy(clickEvents.shopId),
    db
      .selectDistinct({ shopId: coupons.shopId })
      .from(coupons)
      .where(sql`(${coupons.validUntil} is null or ${coupons.validUntil} > now())`),
  ]);

  const clickMap = new Map(clicks.map((c) => [c.shopId, Number(c.n)]));
  // Date.now() is fine here: it is evaluated once per cache entry ("use cache").
  const newSince = Date.now() - 30 * 86_400_000;
  const couponSet = new Set(couponRows.map((c) => c.shopId));

  return rows
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      nameKana: r.nameKana,
      genre: r.genre,
      catchcopy: r.catchcopy,
      priceMin: r.priceMin,
      plan: r.plan,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      prefSlug: r.prefecture.slug,
      prefName: r.prefecture.name,
      areaSlug: r.area.slug,
      areaName: r.area.name,
      nearestStation: r.nearestStation,
      accessNote: r.accessNote,
      lat: r.lat,
      lng: r.lng,
      mainImage: r.images[0]?.url ?? null,
      tags: r.shopTags
        .map((st) => st.tag)
        .sort((a, b) => a.sort - b.sort)
        .map(({ slug, name }) => ({ slug, name })),
      hours: r.hours.map((h) => ({ ...h, openTime: h.openTime.slice(0, 5), closeTime: h.closeTime.slice(0, 5) })),
      clicks30: clickMap.get(r.id) ?? 0,
      hasCoupon: couponSet.has(r.id),
      isNew: !!r.publishedAt && r.publishedAt.getTime() >= newSince,
    }))
    .sort(recommendedOrder);
}

export type AreaWithCount = { slug: string; name: string; description: string | null; shopCount: number };
export type PrefectureWithCount = {
  slug: string;
  name: string;
  shortName: string;
  shopCount: number;
  areas: AreaWithCount[];
};
export type RegionWithPrefs = { slug: string; name: string; shopCount: number; prefectures: PrefectureWithCount[] };

/** Region → prefecture → area tree with published-shop counts (top page, menus, sitemap). */
export async function getGeoTree(): Promise<RegionWithPrefs[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOPS_TAG);

  const [regionRows, prefRows, areaRows, all] = await Promise.all([
    db.select().from(regions).orderBy(asc(regions.sort)),
    db.select().from(prefectures).orderBy(asc(prefectures.sort)),
    db.select().from(areas).orderBy(asc(areas.sort)),
    getAllShopSummaries(),
  ]);

  const countBy = (key: (s: ShopSummary) => string) =>
    all.reduce((m, s) => m.set(key(s), (m.get(key(s)) ?? 0) + 1), new Map<string, number>());
  const prefCounts = countBy((s) => s.prefSlug);
  const areaCounts = countBy((s) => `${s.prefSlug}/${s.areaSlug}`);

  return regionRows.map((r) => {
    const prefs = prefRows
      .filter((p) => p.regionId === r.id)
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        shortName: p.shortName,
        shopCount: prefCounts.get(p.slug) ?? 0,
        areas: areaRows
          .filter((a) => a.prefectureId === p.id)
          .map((a) => ({
            slug: a.slug,
            name: a.name,
            description: a.description,
            shopCount: areaCounts.get(`${p.slug}/${a.slug}`) ?? 0,
          })),
      }));
    return { slug: r.slug, name: r.name, shopCount: prefs.reduce((n, p) => n + p.shopCount, 0), prefectures: prefs };
  });
}

export async function getPrefecture(prefSlug: string) {
  const tree = await getGeoTree();
  for (const region of tree) {
    const pref = region.prefectures.find((p) => p.slug === prefSlug);
    if (pref) return { region, pref };
  }
  return null;
}

export async function getAllTags() {
  "use cache";
  cacheLife("days");
  cacheTag(SHOPS_TAG);
  return db.select({ slug: tags.slug, name: tags.name }).from(tags).orderBy(asc(tags.sort));
}

/** Full shop page data. Returns null for unknown or unpublished shops. */
export async function getShopDetail(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOPS_TAG, `shop:${slug}`);

  const shop = await db.query.shops.findFirst({
    where: and(eq(shops.slug, slug), eq(shops.status, "published")),
    with: {
      prefecture: { columns: { slug: true, name: true, shortName: true } },
      area: { columns: { slug: true, name: true } },
      hours: true,
      images: { orderBy: (img, { asc }) => [asc(img.sort)] },
      shopTags: { with: { tag: true } },
      news: { orderBy: (n, { desc }) => [desc(n.publishedAt)], limit: 5 },
      coupons: {
        where: (c) => sql`(${c.validUntil} is null or ${c.validUntil} > now())`,
        orderBy: (c, { asc }) => [asc(c.id)],
      },
    },
  });
  if (!shop) return null;

  return {
    ...shop,
    hours: shop.hours.map((h) => ({ ...h, openTime: h.openTime.slice(0, 5), closeTime: h.closeTime.slice(0, 5) })),
    tags: shop.shopTags.map((st) => st.tag).sort((a, b) => a.sort - b.sort),
  };
}
export type ShopDetail = NonNullable<Awaited<ReturnType<typeof getShopDetail>>>;

/** Slugs for generateStaticParams; always returns at least one entry (Cache Components requirement). */
export async function getShopSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOPS_TAG);
  const rows = await db.select({ slug: shops.slug }).from(shops).where(eq(shops.status, "published")).orderBy(desc(shops.id));
  return rows.map((r) => r.slug);
}

export async function getActiveCoupons() {
  "use cache";
  cacheLife("hours");
  cacheTag(SHOPS_TAG);
  return db
    .select({
      id: coupons.id,
      title: coupons.title,
      conditions: coupons.conditions,
      validUntil: coupons.validUntil,
      shopSlug: shops.slug,
      shopName: shops.name,
      areaName: areas.name,
      prefName: prefectures.shortName,
    })
    .from(coupons)
    .innerJoin(shops, eq(coupons.shopId, shops.id))
    .innerJoin(areas, eq(shops.areaId, areas.id))
    .innerJoin(prefectures, eq(shops.prefectureId, prefectures.id))
    .where(and(eq(shops.status, "published"), sql`(${coupons.validUntil} is null or ${coupons.validUntil} > now())`))
    .orderBy(asc(coupons.validUntil));
}
