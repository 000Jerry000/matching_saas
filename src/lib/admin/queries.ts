import "server-only";
import { and, asc, count, desc, eq, gte, ilike, lt, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { areas, clickEvents, prefectures, shops, tags } from "@/db/schema";

const DAY = 86_400_000;
/** JST calendar day of a timestamptz column, as 'YYYY-MM-DD'. */
const jstDay = sql<string>`to_char((${clickEvents.createdAt} at time zone 'UTC') + interval '9 hours', 'YYYY-MM-DD')`;

/** 'YYYY-MM-DD' (JST) for the last `days` days, oldest first, ending today. */
function lastJstDays(days: number, now = Date.now()): string[] {
  return Array.from({ length: days }, (_, i) => new Date(now + 9 * 3600_000 - (days - 1 - i) * DAY).toISOString().slice(0, 10));
}

export async function getDashboardStats() {
  const now = Date.now();
  const since30 = new Date(now - 30 * DAY);
  const since60 = new Date(now - 60 * DAY);

  const [statusRows, byType, prev30, daily, top] = await Promise.all([
    db.select({ status: shops.status, n: count() }).from(shops).groupBy(shops.status),
    db.select({ type: clickEvents.type, n: count() }).from(clickEvents).where(gte(clickEvents.createdAt, since30)).groupBy(clickEvents.type),
    db
      .select({ n: count() })
      .from(clickEvents)
      .where(and(gte(clickEvents.createdAt, since60), lt(clickEvents.createdAt, since30))),
    db
      .select({ day: jstDay, n: count() })
      .from(clickEvents)
      .where(gte(clickEvents.createdAt, since30))
      .groupBy(jstDay),
    db
      .select({
        id: shops.id,
        name: shops.name,
        slug: shops.slug,
        areaName: areas.name,
        plan: shops.plan,
        total: count(),
        tel: sql<number>`count(*) filter (where ${clickEvents.type} = 'tel')`.mapWith(Number),
        web: sql<number>`count(*) filter (where ${clickEvents.type} = 'web')`.mapWith(Number),
        map: sql<number>`count(*) filter (where ${clickEvents.type} = 'map')`.mapWith(Number),
      })
      .from(clickEvents)
      .innerJoin(shops, eq(clickEvents.shopId, shops.id))
      .innerJoin(areas, eq(shops.areaId, areas.id))
      .where(gte(clickEvents.createdAt, since30))
      .groupBy(shops.id, areas.name)
      .orderBy(desc(count()))
      .limit(10),
  ]);

  const status = Object.fromEntries(statusRows.map((r) => [r.status, Number(r.n)])) as Partial<Record<"draft" | "published" | "suspended", number>>;
  const type = Object.fromEntries(byType.map((r) => [r.type, Number(r.n)])) as Partial<Record<"tel" | "web" | "map", number>>;
  const total30 = (type.tel ?? 0) + (type.web ?? 0) + (type.map ?? 0);
  const dailyMap = new Map(daily.map((d) => [d.day, Number(d.n)]));

  return {
    published: status.published ?? 0,
    draft: status.draft ?? 0,
    suspended: status.suspended ?? 0,
    total30,
    prev30: Number(prev30[0]?.n ?? 0),
    tel30: type.tel ?? 0,
    web30: type.web ?? 0,
    map30: type.map ?? 0,
    daily: lastJstDays(30, now).map((day) => ({ day, clicks: dailyMap.get(day) ?? 0 })),
    top: top.map((t) => ({ ...t, total: Number(t.total) })),
  };
}

export const ADMIN_PAGE_SIZE = 30;

export async function listShops(opts: { q?: string; status?: string; pref?: string; page?: number }) {
  const where: SQL[] = [];
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_\\]/g, "\\$&")}%`;
    where.push(or(ilike(shops.name, like), ilike(shops.nameKana, like), ilike(shops.slug, like), ilike(areas.name, like))!);
  }
  if (opts.status && ["draft", "published", "suspended"].includes(opts.status))
    where.push(eq(shops.status, opts.status as "draft" | "published" | "suspended"));
  if (opts.pref) where.push(eq(prefectures.slug, opts.pref));
  const cond = where.length ? and(...where) : undefined;
  const page = Math.max(1, opts.page ?? 1);

  const clicks30 = db
    .select({ shopId: clickEvents.shopId, n: count().as("n") })
    .from(clickEvents)
    .where(gte(clickEvents.createdAt, new Date(Date.now() - 30 * DAY)))
    .groupBy(clickEvents.shopId)
    .as("c30");

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: shops.id,
        slug: shops.slug,
        name: shops.name,
        status: shops.status,
        plan: shops.plan,
        genre: shops.genre,
        areaName: areas.name,
        prefName: prefectures.shortName,
        updatedAt: shops.updatedAt,
        clicks30: sql<number>`coalesce(${clicks30.n}, 0)`.mapWith(Number),
      })
      .from(shops)
      .innerJoin(areas, eq(shops.areaId, areas.id))
      .innerJoin(prefectures, eq(shops.prefectureId, prefectures.id))
      .leftJoin(clicks30, eq(clicks30.shopId, shops.id))
      .where(cond)
      .orderBy(desc(shops.updatedAt), desc(shops.id))
      .limit(ADMIN_PAGE_SIZE)
      .offset((page - 1) * ADMIN_PAGE_SIZE),
    db
      .select({ total: count() })
      .from(shops)
      .innerJoin(areas, eq(shops.areaId, areas.id))
      .innerJoin(prefectures, eq(shops.prefectureId, prefectures.id))
      .where(cond),
  ]);
  return { rows, total: Number(total), page, pages: Math.max(1, Math.ceil(Number(total) / ADMIN_PAGE_SIZE)) };
}

export async function getShopFormOptions() {
  const [prefRows, areaRows, tagRows] = await Promise.all([
    db.select({ id: prefectures.id, name: prefectures.name, slug: prefectures.slug }).from(prefectures).orderBy(asc(prefectures.sort)),
    db.select({ id: areas.id, prefectureId: areas.prefectureId, name: areas.name }).from(areas).orderBy(asc(areas.sort)),
    db.select({ id: tags.id, name: tags.name }).from(tags).orderBy(asc(tags.sort)),
  ]);
  return { prefectures: prefRows, areas: areaRows, tags: tagRows };
}

export async function getShopForEdit(id: number) {
  const shop = await db.query.shops.findFirst({
    where: eq(shops.id, id),
    with: { hours: true, shopTags: true, images: { orderBy: (i, { asc }) => [asc(i.sort)] } },
  });
  if (!shop) return null;
  return {
    ...shop,
    hours: shop.hours.map((h) => ({ ...h, openTime: h.openTime.slice(0, 5), closeTime: h.closeTime.slice(0, 5) })),
    tagIds: shop.shopTags.map((t) => t.tagId),
  };
}
export type EditableShop = NonNullable<Awaited<ReturnType<typeof getShopForEdit>>>;
