import { relations } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const shopStatus = pgEnum("shop_status", ["draft", "published", "suspended"]);
export const shopPlan = pgEnum("shop_plan", ["free", "standard", "premium"]);
export const clickType = pgEnum("click_type", ["tel", "web", "map"]);
export const userRole = pgEnum("user_role", ["admin", "shop_owner"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

// ---------------------------------------------------------------------------
// Geography: region → prefecture → area
// ---------------------------------------------------------------------------

export const regions = pgTable("regions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // 関東
  slug: text("slug").notNull().unique(), // kanto
  sort: smallint("sort").notNull().default(0),
});

export const prefectures = pgTable(
  "prefectures",
  {
    id: serial("id").primaryKey(),
    regionId: integer("region_id")
      .notNull()
      .references(() => regions.id),
    name: text("name").notNull(), // 東京都
    shortName: text("short_name").notNull(), // 東京
    slug: text("slug").notNull().unique(), // tokyo
    sort: smallint("sort").notNull().default(0), // JIS code order 1–47
  },
  (t) => [index("prefectures_region_idx").on(t.regionId)],
);

export const areas = pgTable(
  "areas",
  {
    id: serial("id").primaryKey(),
    prefectureId: integer("prefecture_id")
      .notNull()
      .references(() => prefectures.id),
    name: text("name").notNull(), // 吉原
    slug: text("slug").notNull(), // yoshiwara (unique within prefecture)
    description: text("description"),
    sort: smallint("sort").notNull().default(0),
  },
  (t) => [uniqueIndex("areas_pref_slug_uq").on(t.prefectureId, t.slug)],
);

// ---------------------------------------------------------------------------
// Shops
// ---------------------------------------------------------------------------

export const shops = pgTable(
  "shops",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    nameKana: text("name_kana").notNull(),
    prefectureId: integer("prefecture_id")
      .notNull()
      .references(() => prefectures.id),
    areaId: integer("area_id")
      .notNull()
      .references(() => areas.id),
    genre: text("genre").notNull(),
    catchcopy: text("catchcopy"),
    description: text("description"),
    address: text("address").notNull(),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    nearestStation: text("nearest_station"),
    accessNote: text("access_note"), // e.g. 「◯◯駅より送迎あり」
    phone: text("phone"),
    websiteUrl: text("website_url"),
    priceMin: integer("price_min"), // yen, used for filtering/sorting
    priceText: text("price_text"), // free-form 料金システム
    licenseNo: text("license_no"), // 届出確認書 number
    plan: shopPlan("plan").notNull().default("free"),
    status: shopStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("shops_pref_idx").on(t.prefectureId),
    index("shops_area_idx").on(t.areaId),
    index("shops_status_idx").on(t.status),
    index("shops_price_idx").on(t.priceMin),
  ],
);

/**
 * Opening hours, one row per weekday (0 = Sunday … 6 = Saturday, JST).
 * Overnight hours (e.g. 18:00 → 翌05:00) set closesNextDay = true.
 * A weekday with no row means 定休日 (closed).
 */
export const shopHours = pgTable(
  "shop_hours",
  {
    shopId: integer("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    weekday: smallint("weekday").notNull(),
    openTime: time("open_time").notNull(),
    closeTime: time("close_time").notNull(),
    closesNextDay: boolean("closes_next_day").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.shopId, t.weekday] })],
);

export const shopImages = pgTable(
  "shop_images",
  {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt"),
    isMain: boolean("is_main").notNull().default(false),
    sort: smallint("sort").notNull().default(0),
  },
  (t) => [index("shop_images_shop_idx").on(t.shopId)],
);

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // 早朝営業
  slug: text("slug").notNull().unique(), // early-morning
  sort: smallint("sort").notNull().default(0),
});

export const shopTags = pgTable(
  "shop_tags",
  {
    shopId: integer("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.shopId, t.tagId] }), index("shop_tags_tag_idx").on(t.tagId)],
);

export const news = pgTable(
  "news",
  {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("news_shop_idx").on(t.shopId, t.publishedAt)],
);

export const coupons = pgTable(
  "coupons",
  {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    conditions: text("conditions"),
    validUntil: timestamp("valid_until", { withTimezone: true }),
  },
  (t) => [index("coupons_shop_idx").on(t.shopId)],
);

// ---------------------------------------------------------------------------
// Tracking & accounts
// ---------------------------------------------------------------------------

/** Every tap on 電話 / 公式サイト / 地図 — the core "送客" metric shown to shops. */
export const clickEvents = pgTable(
  "click_events",
  {
    id: serial("id").primaryKey(),
    shopId: integer("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    type: clickType("type").notNull(),
    page: text("page"),
    uaHash: text("ua_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("click_events_shop_time_idx").on(t.shopId, t.createdAt)],
);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRole("role").notNull(),
  shopId: integer("shop_id").references(() => shops.id, { onDelete: "set null" }),
  ...timestamps,
});

// ---------------------------------------------------------------------------
// Relations (for db.query.* relational API)
// ---------------------------------------------------------------------------

export const regionsRelations = relations(regions, ({ many }) => ({
  prefectures: many(prefectures),
}));

export const prefecturesRelations = relations(prefectures, ({ one, many }) => ({
  region: one(regions, { fields: [prefectures.regionId], references: [regions.id] }),
  areas: many(areas),
  shops: many(shops),
}));

export const areasRelations = relations(areas, ({ one, many }) => ({
  prefecture: one(prefectures, { fields: [areas.prefectureId], references: [prefectures.id] }),
  shops: many(shops),
}));

export const shopsRelations = relations(shops, ({ one, many }) => ({
  prefecture: one(prefectures, { fields: [shops.prefectureId], references: [prefectures.id] }),
  area: one(areas, { fields: [shops.areaId], references: [areas.id] }),
  hours: many(shopHours),
  images: many(shopImages),
  shopTags: many(shopTags),
  news: many(news),
  coupons: many(coupons),
  clicks: many(clickEvents),
}));

export const shopHoursRelations = relations(shopHours, ({ one }) => ({
  shop: one(shops, { fields: [shopHours.shopId], references: [shops.id] }),
}));

export const shopImagesRelations = relations(shopImages, ({ one }) => ({
  shop: one(shops, { fields: [shopImages.shopId], references: [shops.id] }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  shopTags: many(shopTags),
}));

export const shopTagsRelations = relations(shopTags, ({ one }) => ({
  shop: one(shops, { fields: [shopTags.shopId], references: [shops.id] }),
  tag: one(tags, { fields: [shopTags.tagId], references: [tags.id] }),
}));

export const newsRelations = relations(news, ({ one }) => ({
  shop: one(shops, { fields: [news.shopId], references: [shops.id] }),
}));

export const couponsRelations = relations(coupons, ({ one }) => ({
  shop: one(shops, { fields: [coupons.shopId], references: [shops.id] }),
}));

export const clickEventsRelations = relations(clickEvents, ({ one }) => ({
  shop: one(shops, { fields: [clickEvents.shopId], references: [shops.id] }),
}));
