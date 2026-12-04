import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { ShopBrowser, type SortKey } from "@/components/shop/shop-browser";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ListSkeleton } from "@/components/site/list-skeleton";
import { PREFECTURES } from "@/lib/geo";
import { getAllShopSummaries, getAllTags } from "@/lib/queries";
import { matchesKeyword } from "@/lib/search";

export const metadata: Metadata = {
  title: "条件からお店を探す",
  description: "キーワード・エリア・営業中・料金・特徴などの条件から、全国の掲載店舗を検索できます。",
  alternates: { canonical: "/search" },
};

const SORTS: SortKey[] = ["recommended", "popular", "new", "price_asc", "price_desc"];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(",") : []);

async function SearchResults({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const pref = one(sp.pref);
  const [all, tags] = await Promise.all([getAllShopSummaries(), getAllTags()]);
  const shops = all.filter((s) => (!pref || s.prefSlug === pref) && matchesKeyword(s, q));
  const sort = SORTS.includes(one(sp.sort) as SortKey) ? (one(sp.sort) as SortKey) : "recommended";
  const prefName = PREFECTURES.find((p) => p.slug === pref)?.name;

  return (
    <div className="space-y-4">
      <form action="/search" className="grid gap-2 rounded-xl border bg-card p-3 sm:grid-cols-[1fr_12rem_auto]">
        <label className="sr-only" htmlFor="search-q">
          キーワード
        </label>
        <input
          id="search-q"
          name="q"
          defaultValue={q}
          placeholder="店名・エリア・駅名（例：吉原、すすきの）"
          className="h-10 rounded-lg border bg-background px-3 text-base"
        />
        <label className="sr-only" htmlFor="search-pref">
          都道府県
        </label>
        <select id="search-pref" name="pref" defaultValue={pref} className="h-10 rounded-lg border bg-background px-2 text-sm">
          <option value="">全国</option>
          {PREFECTURES.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
        <button type="submit" className="flex h-10 items-center justify-center gap-1 rounded-lg bg-primary px-5 font-bold text-primary-foreground">
          <Search className="size-4" />
          検索
        </button>
      </form>

      {(q || prefName) && (
        <p className="text-sm text-muted-foreground">
          {prefName && <strong className="text-foreground">{prefName}</strong>}
          {prefName && q && " × "}
          {q && <strong className="text-foreground">「{q}」</strong>}
          の検索結果
        </p>
      )}

      <ShopBrowser
        key={JSON.stringify(sp)}
        shops={shops}
        tags={tags}
        initialSort={sort}
        initialFilters={{
          openNow: one(sp.open) === "1",
          couponOnly: one(sp.coupon) === "1",
          tags: many(sp.tag),
          genres: many(sp.genre),
        }}
        emptyMessage="条件に合うお店が見つかりませんでした。キーワードを変えてお試しください。"
      />
    </div>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ name: "条件から探す" }]} />
      <h1 className="text-xl font-bold">条件からお店を探す</h1>
      <Suspense fallback={<ListSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
