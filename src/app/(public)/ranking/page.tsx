import type { Metadata } from "next";
import Link from "next/link";
import { ShopRow } from "@/components/shop/shop-card";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { getAllShopSummaries, getGeoTree } from "@/lib/queries";

export const metadata: Metadata = {
  title: "人気ランキング",
  description: "直近30日間のアクセス（電話・公式サイト・地図）をもとにした全国の人気店舗ランキングです。",
  alternates: { canonical: "/ranking" },
};

export default async function RankingPage() {
  const [shops, tree] = await Promise.all([getAllShopSummaries(), getGeoTree()]);
  const top = [...shops].sort((a, b) => b.clicks30 - a.clicks30).slice(0, 30);
  const regionTops = tree
    .map((r) => ({
      ...r,
      top: shops
        .filter((s) => r.prefectures.some((p) => p.slug === s.prefSlug))
        .sort((a, b) => b.clicks30 - a.clicks30)
        .slice(0, 3),
    }))
    .filter((r) => r.top.length > 0);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ name: "人気ランキング" }]} />
      <header>
        <h1 className="text-xl font-bold">全国人気ランキング TOP30</h1>
        <p className="mt-1 text-xs text-muted-foreground">直近30日間の電話・公式サイト・地図のタップ数をもとに集計しています（1時間ごとに更新）。</p>
      </header>
      <ol className="grid gap-2.5 lg:grid-cols-2">
        {top.map((s, i) => (
          <li key={s.id}>
            <ShopRow shop={s} rank={i + 1} />
          </li>
        ))}
      </ol>
      <section className="space-y-3">
        <h2 className="text-lg font-bold">地方別ランキング</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {regionTops.map((r) => (
            <div key={r.slug} className="space-y-2 rounded-xl border p-3">
              <h3 className="font-bold">{r.name}</h3>
              <ol className="space-y-2">
                {r.top.map((s, i) => (
                  <li key={s.id}>
                    <ShopRow shop={s} rank={i + 1} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
      <p className="text-center text-sm">
        <Link href="/search?sort=popular" className="text-primary hover:underline">
          条件を指定して人気順に探す ›
        </Link>
      </p>
    </div>
  );
}
