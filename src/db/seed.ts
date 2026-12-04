/**
 * Demo seed: regions, 47 prefectures, demo areas, tags, ~150 FICTIONAL shops
 * (hours, images, news, coupons), 60 days of click events and one admin user.
 *
 *   npm run db:seed              # refuses if shops already exist
 *   npm run db:seed -- --reset   # wipes all data, then seeds
 *   npm run db:seed -- --if-empty  # no-op when shops exist (used by the Vercel build)
 *
 * All shop names, phone numbers (xx-0000-xxxx: unassigned in Japan), URLs (example.com)
 * and addresses are fictional. Output is deterministic (seeded PRNG) except timestamps.
 */
import "./env";
import { count, sql } from "drizzle-orm";
import { AREAS, PREFECTURES, REGIONS, type AreaDef } from "../lib/geo";
import { hashPassword } from "../lib/password";
import { openDb } from "./client";
import * as s from "./schema";

const args = new Set(process.argv.slice(2));
const SHOP_COUNT = Number(process.env.SEED_SHOP_COUNT ?? 150);

// ---------------------------------------------------------------------------
// Deterministic randomness
// ---------------------------------------------------------------------------
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261204);
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
const chance = (p: number) => rand() < p;
const sample = <T,>(xs: readonly T[], n: number): T[] => {
  const copy = [...xs];
  const out: T[] = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
};

// ---------------------------------------------------------------------------
// Fictional content building blocks
// ---------------------------------------------------------------------------
const NAMES: [name: string, kana: string, romaji: string][] = [
  ["ルミエール", "るみえーる", "lumiere"], ["エトワール", "えとわーる", "etoile"], ["シャンティ", "しゃんてぃ", "shanti"],
  ["ヴィーナス", "ゔぃーなす", "venus"], ["クイーンズコート", "くいーんずこーと", "queens-court"], ["ローズガーデン", "ろーずがーでん", "rose-garden"],
  ["プリマヴェーラ", "ぷりまゔぇーら", "primavera"], ["ブルーラグーン", "ぶるーらぐーん", "blue-lagoon"], ["シルクロード", "しるくろーど", "silk-road"],
  ["ミラージュ", "みらーじゅ", "mirage"], ["フォンテーヌ", "ふぉんてーぬ", "fontaine"], ["アクアパレス", "あくあぱれす", "aqua-palace"],
  ["ル・シエル", "るしえる", "le-ciel"], ["ベルサイユ", "べるさいゆ", "versailles"], ["オリエンタル", "おりえんたる", "oriental"],
  ["ムーンライト", "むーんらいと", "moonlight"], ["スターダスト", "すたーだすと", "stardust"], ["ラ・メール", "らめーる", "la-mer"],
  ["グランシャトー", "ぐらんしゃとー", "grand-chateau"], ["パピヨン", "ぱぴよん", "papillon"], ["カサブランカ", "かさぶらんか", "casablanca"],
  ["セレナーデ", "せれなーで", "serenade"], ["ティアラ", "てぃあら", "tiara"], ["アムール", "あむーる", "amour"],
  ["花水木", "はなみずき", "hanamizuki"], ["雅", "みやび", "miyabi"], ["桜花亭", "おうかてい", "oukatei"],
  ["月華", "げっか", "gekka"], ["紅", "くれない", "kurenai"], ["彩", "いろどり", "irodori"],
  ["艶", "つや", "tsuya"], ["粋", "いき", "iki"], ["夢見草", "ゆめみぐさ", "yumemigusa"],
  ["プレジデント", "ぷれじでんと", "president"], ["エンペラー", "えんぺらー", "emperor"], ["ロイヤル", "ろいやる", "royal"],
  ["ジュエリー", "じゅえりー", "jewelry"], ["ダイヤモンド", "だいやもんど", "diamond"], ["サファイア", "さふぁいあ", "sapphire"],
  ["パール", "ぱーる", "pearl"], ["オーキッド", "おーきっど", "orchid"], ["マーメイド", "まーめいど", "mermaid"],
];

type Genre = { name: string; priceMin: [number, number]; weight: number };
const GENRES: Genre[] = [
  { name: "大衆店", priceMin: [9000, 18000], weight: 5 },
  { name: "中級店", priceMin: [20000, 38000], weight: 4 },
  { name: "高級店", priceMin: [45000, 90000], weight: 2 },
];

const CATCHCOPIES = [
  "駅から徒歩3分、初めての方でも安心のサービス",
  "上質な空間でゆったりとした時間をお過ごしください",
  "リーズナブルな料金で満足度No.1を目指します",
  "早朝から深夜まで、ご都合に合わせてご利用いただけます",
  "リニューアルオープン！全室改装で快適さがアップ",
  "スタッフ一同、心を込めてお迎えいたします",
  "女性スタッフ常駐、清潔さと安心感にこだわったお店",
  "老舗の安心感と確かなホスピタリティ",
];

const HOUR_PATTERNS: { open: string; close: string; nextDay: boolean; w: number }[] = [
  { open: "10:00", close: "00:00", nextDay: true, w: 4 },
  { open: "12:00", close: "05:00", nextDay: true, w: 3 },
  { open: "06:00", close: "00:00", nextDay: true, w: 2 },
  { open: "09:00", close: "23:00", nextDay: false, w: 2 },
  { open: "18:00", close: "05:00", nextDay: true, w: 2 },
  { open: "11:00", close: "02:00", nextDay: true, w: 2 },
  { open: "00:00", close: "00:00", nextDay: true, w: 1 }, // 24h
];

const TAGS: [name: string, slug: string][] = [
  ["早朝営業", "early-morning"], ["深夜営業", "late-night"], ["24時間営業", "24h"], ["年中無休", "no-holiday"],
  ["駅チカ", "near-station"], ["送迎あり", "pickup"], ["カード利用可", "credit-card"], ["駐車場あり", "parking"],
  ["初回割引", "first-visit-discount"], ["新人在籍", "newcomers"], ["英語対応", "english"], ["個室待合", "private-waiting"],
];

const NEWS_TITLES = [
  "年末年始の営業時間のお知らせ", "新人スタッフが入店しました", "期間限定キャンペーン開催中", "店内リニューアルのお知らせ",
  "ポイントカード始めました", "雨の日割引を実施します", "公式サイトをリニューアルしました", "平日昼割のご案内",
];

const PHONE_PREFIX: Record<string, string> = {
  hokkaido: "011", miyagi: "022", tokyo: "03", kanagawa: "045", saitama: "048", chiba: "043", aichi: "052",
  gifu: "058", shizuoka: "054", osaka: "06", hyogo: "078", kyoto: "075", shiga: "077", hiroshima: "082",
  fukuoka: "092", kumamoto: "096", okinawa: "098",
};

/** Relative weight of shops per area (bigger districts get more shops). */
const AREA_WEIGHT: Record<string, number> = {
  yoshiwara: 14, kawasaki: 9, susukino: 8, fukuhara: 9, kanazuen: 7, nakasu: 8, ogoto: 5, shinjuku: 6, ikebukuro: 5,
  umeda: 5, namba: 5, sakaecho: 5, sakae: 4,
};

// ---------------------------------------------------------------------------
async function main() {
  const { db, close } = openDb();
  console.log(`Seeding${process.env.LOCAL_DB ? " the local database" : ""}…`);

  const [{ n: existing }] = await db.select({ n: count() }).from(s.shops);
  if (existing > 0 && !args.has("--reset")) {
    if (args.has("--if-empty")) {
      console.log(`Skipped: ${existing} shops already exist.`);
      await close();
      return;
    }
    console.error(`Database already has ${existing} shops. Re-run with --reset to wipe and reseed.`);
    await close();
    process.exit(1);
  }

  await db.transaction(async (tx) => {
    await tx.execute(sql`truncate table
      click_events, coupons, news, shop_tags, shop_images, shop_hours, users, shops, tags, areas, prefectures, regions
      restart identity cascade`);

    // --- geography -----------------------------------------------------------
    const regionRows = await tx
      .insert(s.regions)
      .values(REGIONS.map((r, i) => ({ name: r.name, slug: r.slug, sort: i + 1 })))
      .returning();
    const regionId = new Map(regionRows.map((r) => [r.slug, r.id]));

    const prefRows = await tx
      .insert(s.prefectures)
      .values(
        PREFECTURES.map((p) => ({
          regionId: regionId.get(p.regionSlug)!,
          name: p.name,
          shortName: p.shortName,
          slug: p.slug,
          sort: p.sort,
        })),
      )
      .returning();
    const prefId = new Map(prefRows.map((p) => [p.slug, p.id]));
    const prefName = new Map(prefRows.map((p) => [p.slug, p.name]));

    const areaRows = await tx
      .insert(s.areas)
      .values(
        AREAS.map((a, i) => ({
          prefectureId: prefId.get(a.prefSlug)!,
          name: a.name,
          slug: a.slug,
          description: a.description,
          sort: i + 1,
        })),
      )
      .returning();
    const areaId = new Map(areaRows.map((a) => [`${a.prefectureId}:${a.slug}`, a.id]));

    // --- tags ----------------------------------------------------------------
    const tagRows = await tx
      .insert(s.tags)
      .values(TAGS.map(([name, slug], i) => ({ name, slug, sort: i + 1 })))
      .returning();
    const tagId = new Map(tagRows.map((t) => [t.slug, t.id]));

    // --- shops ---------------------------------------------------------------
    const weightedAreas: AreaDef[] = AREAS.flatMap((a) => Array(AREA_WEIGHT[a.slug] ?? 3).fill(a));
    const weightedGenres = GENRES.flatMap((g) => Array(g.weight).fill(g) as Genre[]);
    const weightedHours = HOUR_PATTERNS.flatMap((h) => Array(h.w).fill(h) as typeof HOUR_PATTERNS);
    const usedSlugs = new Set<string>();
    const now = Date.now();
    const DAY = 86_400_000;

    for (let i = 0; i < SHOP_COUNT; i++) {
      // Guarantee every demo area gets at least one shop, then distribute by weight.
      const area = i < AREAS.length ? AREAS[i] : pick(weightedAreas);
      const genre = pick(weightedGenres);
      const [baseName, baseKana, baseRomaji] = pick(NAMES);
      const name = chance(0.35) ? `${baseName} ${area.name}店` : baseName;
      let slug = `${baseRomaji}-${area.slug}`;
      for (let n = 2; usedSlugs.has(slug); n++) slug = `${baseRomaji}-${area.slug}-${n}`;
      usedSlugs.add(slug);

      const step = genre.name === "高級店" ? 5000 : 1000;
      const priceMin = Math.round(int(genre.priceMin[0], genre.priceMin[1]) / step) * step;
      const h = pick(weightedHours);
      const holiday = chance(0.3) ? int(0, 6) : null;
      const station = pick(area.stations);
      const walk = int(1, 12);
      const plan = chance(0.1) ? "premium" : chance(0.28) ? "standard" : "free";
      const status = i >= AREAS.length && chance(0.04) ? "draft" : "published";
      // ~12% of shops are "new" (published in the last 30 days)
      const ageDays = chance(0.12) ? int(0, 29) : int(30, 900);
      const phonePrefix = PHONE_PREFIX[area.prefSlug] ?? "03";
      const prices = [60, 90, 120].map(
        (m, k) => `${m}分 ${(Math.round((priceMin * [1, 1.4, 1.8][k]) / 1000) * 1000).toLocaleString("ja-JP")}円〜`,
      );

      const [shop] = await tx
        .insert(s.shops)
        .values({
          slug,
          name,
          nameKana: name === baseName ? baseKana : `${baseKana} ${area.name}てん`,
          prefectureId: prefId.get(area.prefSlug)!,
          areaId: areaId.get(`${prefId.get(area.prefSlug)}:${area.slug}`)!,
          genre: genre.name,
          catchcopy: pick(CATCHCOPIES),
          description:
            `${area.name}エリアの${genre.name}「${name}」です。${station}から徒歩約${walk}分。` +
            `清潔で落ち着いた店内で、心地よいひとときをお過ごしいただけます。` +
            `ご予約・お問い合わせはお電話または公式サイトから承っております。（※本店舗はデモ用の架空データです）`,
          address: `${prefName.get(area.prefSlug)}${area.addressBase}${int(1, 30)}-${int(1, 20)}`,
          lat: area.lat + (rand() - 0.5) * 0.008,
          lng: area.lng + (rand() - 0.5) * 0.01,
          nearestStation: station,
          accessNote: chance(0.4) ? `${station}より無料送迎あり（要予約）` : `${station}より徒歩約${walk}分`,
          phone: `${phonePrefix}-0000-${String(int(0, 9999)).padStart(4, "0")}`,
          websiteUrl: `https://example.com/shops/${slug}`,
          priceMin,
          priceText: prices.join(" / "),
          licenseNo: `第${int(100, 999)}${String(int(1000, 9999))}号（デモ）`,
          plan,
          status,
          publishedAt: status === "published" ? new Date(now - ageDays * DAY - int(0, DAY)) : null,
        })
        .returning({ id: s.shops.id });

      // hours
      await tx.insert(s.shopHours).values(
        [0, 1, 2, 3, 4, 5, 6]
          .filter((wd) => wd !== holiday)
          .map((weekday) => ({ shopId: shop.id, weekday, openTime: h.open, closeTime: h.close, closesNextDay: h.nextDay })),
      );

      // images: one main + 2–4 gallery, from 12 abstract placeholders
      const imgs = sample([...Array(12).keys()], int(3, 5));
      await tx.insert(s.shopImages).values(
        imgs.map((n, k) => ({
          shopId: shop.id,
          url: `/demo/shop-${String(n + 1).padStart(2, "0")}.svg`,
          alt: `${name} 店内イメージ${k + 1}`,
          isMain: k === 0,
          sort: k,
        })),
      );

      // tags consistent with hours/holiday, plus some random ones
      const is24 = h.open === "00:00" && h.close === "00:00";
      const tagSlugs = new Set<string>();
      if (is24) tagSlugs.add("24h");
      else {
        if (Number(h.open.slice(0, 2)) <= 6) tagSlugs.add("early-morning");
        if (h.nextDay && h.close !== "00:00") tagSlugs.add("late-night");
      }
      if (holiday === null) tagSlugs.add("no-holiday");
      if (walk <= 5) tagSlugs.add("near-station");
      for (const t of sample(["pickup", "credit-card", "parking", "first-visit-discount", "newcomers", "english", "private-waiting"], int(1, 4)))
        tagSlugs.add(t);
      await tx.insert(s.shopTags).values([...tagSlugs].map((t) => ({ shopId: shop.id, tagId: tagId.get(t)! })));

      // news
      const newsCount = int(0, 3);
      if (newsCount)
        await tx.insert(s.news).values(
          sample(NEWS_TITLES, newsCount).map((title, k) => ({
            shopId: shop.id,
            title,
            body: `${title}。詳しくは店舗までお問い合わせください。（デモ用のお知らせです）`,
            publishedAt: new Date(now - (k * int(3, 20) + int(0, 5)) * DAY),
          })),
        );

      // coupons
      if (chance(0.4))
        await tx.insert(s.coupons).values({
          shopId: shop.id,
          title: pick(["初回ご利用 1,000円OFF", "平日昼割 2,000円OFF", "当サイト限定 入会金無料", "ロングコース 3,000円OFF"]),
          conditions: "ご予約時に「サイトを見た」とお伝えください。他の割引との併用不可。",
          validUntil: new Date(now + int(14, 120) * DAY),
        });

      // click events over the last 60 days (premium/standard shops get more traffic)
      if (status === "published") {
        const base = plan === "premium" ? 10 : plan === "standard" ? 5 : 2;
        const events: (typeof s.clickEvents.$inferInsert)[] = [];
        for (let d = 0; d < 60; d++) {
          const perDay = Math.max(0, Math.round(base * (0.4 + rand() * 1.2) * (d < ageDays ? 1 : 0)));
          for (let e = 0; e < perDay; e++) {
            const r = rand();
            events.push({
              shopId: shop.id,
              type: r < 0.55 ? "tel" : r < 0.85 ? "web" : "map",
              page: `/shop/${slug}`,
              createdAt: new Date(now - d * DAY - int(0, DAY - 1)),
            });
          }
        }
        for (let k = 0; k < events.length; k += 500) await tx.insert(s.clickEvents).values(events.slice(k, k + 500));
      }
    }

    // --- admin user ----------------------------------------------------------
    const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
    const password = process.env.ADMIN_PASSWORD ?? "demo-admin-2026";
    await tx.insert(s.users).values({ email, passwordHash: await hashPassword(password), role: "admin" });
    console.log(`Admin user: ${email} / ${process.env.ADMIN_PASSWORD ? "(ADMIN_PASSWORD)" : password}`);
  });

  const [[shops], [clicks]] = await Promise.all([
    db.select({ n: count() }).from(s.shops),
    db.select({ n: count() }).from(s.clickEvents),
  ]);
  console.log(`Seeded ${PREFECTURES.length} prefectures, ${AREAS.length} areas, ${shops.n} shops, ${clicks.n} click events.`);
  await close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
