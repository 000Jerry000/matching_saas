import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ListSkeleton } from "@/components/site/list-skeleton";
import { PREFECTURES, prefectureBySlug } from "@/lib/geo";
import { getAllShopSummaries, getAllTags, getPrefecture } from "@/lib/queries";

export function generateStaticParams() {
  return PREFECTURES.map((p) => ({ pref: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[pref]">): Promise<Metadata> {
  const { pref } = await params;
  const p = prefectureBySlug(pref);
  if (!p) return {};
  return {
    title: `${p.name}のお店一覧・エリアから探す`,
    description: `${p.name}の掲載店舗を一覧で紹介。エリア・料金・営業時間から比較して、目的のお店をすぐに見つけられます。`,
    alternates: { canonical: `/${pref}` },
  };
}

async function PrefectureContent({ params }: Pick<PageProps<"/[pref]">, "params">) {
  const { pref: prefSlug } = await params;
  const [found, all, tags] = await Promise.all([getPrefecture(prefSlug), getAllShopSummaries(), getAllTags()]);
  if (!found) notFound();
  const { region, pref } = found;
  const shops = all.filter((s) => s.prefSlug === prefSlug);
  const areasWithShops = pref.areas.filter((a) => a.shopCount > 0);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ name: region.name }, { name: pref.name }]} />
      <header>
        <h1 className="text-xl font-bold sm:text-2xl">{pref.name}のお店一覧</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pref.name}の掲載店舗 <strong className="text-foreground">{shops.length}</strong> 件
        </p>
      </header>

      {areasWithShops.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-bold">エリアから探す</h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {areasWithShops.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/${prefSlug}/${a.slug}`}
                  className="flex h-full flex-col rounded-xl border bg-card p-3 hover:border-primary hover:bg-accent/40"
                >
                  <span className="font-bold">
                    {a.name}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">({a.shopCount})</span>
                  </span>
                  {a.description && <span className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{a.description}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-sm font-bold">{pref.shortName}のすべてのお店</h2>
        <ShopBrowser
          shops={shops}
          tags={tags}
          areaOptions={areasWithShops.map((a) => ({ slug: a.slug, name: a.name }))}
          emptyMessage={`${pref.name}の掲載店舗は現在準備中です。`}
        />
      </section>
    </div>
  );
}

// Unknown slugs get a real 404 from src/proxy.ts. `params` must only be awaited inside <Suspense>:
// awaiting it here breaks background regeneration after an admin edit invalidates the cache.
export default function PrefecturePage({ params }: PageProps<"/[pref]">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <PrefectureContent params={params} />
    </Suspense>
  );
}
