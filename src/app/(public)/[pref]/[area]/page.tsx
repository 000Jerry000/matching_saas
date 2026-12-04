import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ListSkeleton } from "@/components/site/list-skeleton";
import { AREAS, areaBySlug, prefectureBySlug } from "@/lib/geo";
import { getAllShopSummaries, getAllTags, getPrefecture } from "@/lib/queries";

export function generateStaticParams() {
  return AREAS.map((a) => ({ pref: a.prefSlug, area: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[pref]/[area]">): Promise<Metadata> {
  const { pref, area } = await params;
  const p = prefectureBySlug(pref);
  const a = areaBySlug(pref, area);
  if (!p || !a) return {};
  return {
    title: `${a.name}（${p.shortName}）のお店一覧`,
    description: `${p.name}・${a.name}エリアの掲載店舗一覧。${a.description}`,
    alternates: { canonical: `/${pref}/${area}` },
  };
}

async function AreaContent({ params }: Pick<PageProps<"/[pref]/[area]">, "params">) {
  const { pref: prefSlug, area: areaSlug } = await params;
  const [found, all, tags] = await Promise.all([getPrefecture(prefSlug), getAllShopSummaries(), getAllTags()]);
  const area = found?.pref.areas.find((a) => a.slug === areaSlug);
  if (!found || !area) notFound();
  const { region, pref } = found;
  const shops = all.filter((s) => s.prefSlug === prefSlug && s.areaSlug === areaSlug);
  const siblings = pref.areas.filter((a) => a.slug !== areaSlug && a.shopCount > 0);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ name: region.name }, { name: pref.name, href: `/${prefSlug}` }, { name: area.name }]} />
      <header className="space-y-1">
        <h1 className="text-xl font-bold sm:text-2xl">
          {area.name}のお店一覧
          <span className="ml-2 text-sm font-normal text-muted-foreground">{pref.name}</span>
        </h1>
        {area.description && <p className="text-sm text-muted-foreground">{area.description}</p>}
      </header>

      {siblings.length > 0 && (
        <nav aria-label={`${pref.shortName}の他のエリア`} className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-xs text-muted-foreground">{pref.shortName}の他のエリア：</span>
          {siblings.map((a) => (
            <Link key={a.slug} href={`/${prefSlug}/${a.slug}`} className="rounded-full border px-2.5 py-0.5 hover:border-primary hover:text-primary">
              {a.name}
            </Link>
          ))}
        </nav>
      )}

      <ShopBrowser shops={shops} tags={tags} emptyMessage={`${area.name}の掲載店舗は現在準備中です。`} />
    </div>
  );
}

// Unknown slugs get a real 404 from src/proxy.ts. `params` must only be awaited inside <Suspense>:
// awaiting it here breaks background regeneration after an admin edit invalidates the cache.
export default function AreaPage({ params }: PageProps<"/[pref]/[area]">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <AreaContent params={params} />
    </Suspense>
  );
}
