import Link from "next/link";
import { Clock, Crown, Search, Sparkles, Ticket } from "lucide-react";
import { ShopRow, ShopTile } from "@/components/shop/shop-card";
import { getAllShopSummaries, getGeoTree } from "@/lib/queries";
import { siteConfig } from "@/lib/site";

function SectionTitle({ icon, title, href, linkLabel = "もっと見る" }: { icon: React.ReactNode; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="text-primary">{icon}</span>
      <h2 className="text-lg font-bold">{title}</h2>
      {href && (
        <Link href={href} className="ml-auto text-sm text-primary hover:underline">
          {linkLabel} ›
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const [tree, shops] = await Promise.all([getGeoTree(), getAllShopSummaries()]);
  const total = shops.length;
  const pickup = shops.filter((s) => s.plan === "premium").slice(0, 10);
  const newest = shops
    .filter((s) => s.isNew)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, 10);
  const ranking = [...shops].sort((a, b) => b.clicks30 - a.clicks30).slice(0, 5);
  const popularAreas = tree
    .flatMap((r) => r.prefectures.flatMap((p) => p.areas.map((a) => ({ ...a, prefSlug: p.slug, prefName: p.shortName }))))
    .filter((a) => a.shopCount > 0)
    .sort((a, b) => b.shopCount - a.shopCount)
    .slice(0, 12);

  return (
    <div className="space-y-10">
      {/* hero */}
      <section className="-mx-4 -mt-4 bg-gradient-to-br from-rose-600 via-rose-500 to-pink-500 px-4 py-8 text-white sm:rounded-b-3xl sm:py-12">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <h1 className="text-2xl leading-snug font-bold sm:text-3xl">
            全国{total.toLocaleString()}店舗から
            <br className="sm:hidden" />
            あなたにぴったりのお店を
          </h1>
          <p className="text-sm text-white/85">{siteConfig.tagline}</p>
          <form action="/search" className="flex gap-2 rounded-xl bg-white p-1.5 shadow-lg">
            <label htmlFor="q" className="sr-only">
              キーワード
            </label>
            <input
              id="q"
              name="q"
              placeholder="店名・エリア・駅名で検索"
              className="min-w-0 flex-1 rounded-lg px-3 text-base text-foreground outline-none"
            />
            <button type="submit" className="flex h-10 items-center gap-1 rounded-lg bg-primary px-4 font-bold text-primary-foreground">
              <Search className="size-4" />
              検索
            </button>
          </form>
          <div className="grid grid-cols-3 gap-2 text-sm font-bold">
            <Link href="/search?open=1" className="flex flex-col items-center gap-1 rounded-xl bg-white/15 py-3 hover:bg-white/25">
              <Clock className="size-5" />
              営業中のお店
            </Link>
            <Link href="/ranking" className="flex flex-col items-center gap-1 rounded-xl bg-white/15 py-3 hover:bg-white/25">
              <Crown className="size-5" />
              ランキング
            </Link>
            <Link href="/coupons" className="flex flex-col items-center gap-1 rounded-xl bg-white/15 py-3 hover:bg-white/25">
              <Ticket className="size-5" />
              クーポン
            </Link>
          </div>
        </div>
      </section>

      {/* area picker */}
      <section>
        <SectionTitle icon={<Search className="size-5" />} title="エリアから探す" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tree.map((r) => (
            <div key={r.slug} className="rounded-xl border bg-card p-3">
              <h3 className="mb-2 flex items-baseline justify-between text-sm font-bold">
                {r.name}
                <span className="text-xs font-normal text-muted-foreground">{r.shopCount}店</span>
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {r.prefectures.map((p) => (
                  <li key={p.slug}>
                    {p.shopCount > 0 ? (
                      <Link
                        href={`/${p.slug}`}
                        className="block rounded-md bg-accent px-2 py-1 text-sm font-medium text-accent-foreground hover:bg-primary hover:text-primary-foreground"
                      >
                        {p.shortName}
                        <span className="ml-0.5 text-[10px] opacity-70">({p.shopCount})</span>
                      </Link>
                    ) : (
                      <span className="block rounded-md bg-muted px-2 py-1 text-sm text-muted-foreground/50">{p.shortName}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* popular areas */}
      <section>
        <SectionTitle icon={<Sparkles className="size-5" />} title="人気のエリア" />
        <ul className="flex flex-wrap gap-2">
          {popularAreas.map((a) => (
            <li key={`${a.prefSlug}/${a.slug}`}>
              <Link
                href={`/${a.prefSlug}/${a.slug}`}
                className="block rounded-full border bg-card px-3.5 py-1.5 text-sm hover:border-primary hover:text-primary"
              >
                {a.name}
                <span className="ml-1 text-xs text-muted-foreground">
                  {a.prefName}・{a.shopCount}店
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* pickup (paid placement) */}
      {pickup.length > 0 && (
        <section>
          <SectionTitle icon={<Crown className="size-5" />} title="PICKUP 注目のお店" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
            {pickup.map((s) => (
              <ShopTile key={s.id} shop={s} />
            ))}
          </div>
        </section>
      )}

      {/* new */}
      {newest.length > 0 && (
        <section>
          <SectionTitle icon={<Sparkles className="size-5" />} title="新着店舗" href="/new" />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
            {newest.map((s) => (
              <ShopTile key={s.id} shop={s} />
            ))}
          </div>
        </section>
      )}

      {/* ranking */}
      <section>
        <SectionTitle icon={<Crown className="size-5" />} title="全国人気ランキング" href="/ranking" linkLabel="TOP30を見る" />
        <ol className="grid gap-2.5 lg:grid-cols-2">
          {ranking.map((s, i) => (
            <li key={s.id}>
              <ShopRow shop={s} rank={i + 1} />
            </li>
          ))}
        </ol>
      </section>

      {/* for shops */}
      <section className="rounded-2xl border-2 border-dashed border-primary/30 bg-accent/40 p-5 text-center">
        <h2 className="font-bold">掲載をご希望の店舗様へ</h2>
        <p className="mt-1 text-sm text-muted-foreground">無料掲載から、上位表示・PICKUP枠まで。電話・サイト誘導数を毎月レポートします。</p>
        <Link
          href="/for-shops"
          className="mt-3 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
        >
          掲載プランを見る
        </Link>
      </section>
    </div>
  );
}
