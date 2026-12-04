import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Clock, CreditCard, MapPin, Ticket, Train } from "lucide-react";
import { LazyShopMap } from "@/components/shop/lazy-map";
import { OpenBadge } from "@/components/shop/open-badge";
import { ShopImage, ShopRow } from "@/components/shop/shop-card";
import { ShopCtaButtons, StickyCta } from "@/components/shop/shop-cta";
import { TrackLink } from "@/components/shop/track-link";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { JsonLd } from "@/components/site/json-ld";
import { googleMapsUrl, jaDate, priceFrom, shortDate, telHref } from "@/lib/format";
import { summarizeHours, weeklyTable } from "@/lib/hours";
import { getAllShopSummaries, getShopDetail, getShopSlugs } from "@/lib/queries";
import { siteConfig } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getShopSlugs();
  // Cache Components requires at least one param; unknown slugs still render on demand.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const shop = await getShopDetail(slug);
  if (!shop) return { title: "店舗が見つかりません", robots: { index: false, follow: false } };
  const main = shop.images.find((i) => i.isMain) ?? shop.images[0];
  return {
    title: `${shop.name}（${shop.area.name}・${shop.genre}）`,
    description: `${shop.prefecture.shortName}・${shop.area.name}の${shop.genre}「${shop.name}」。${shop.catchcopy ?? ""} 料金・営業時間・アクセス・クーポン情報。`,
    alternates: { canonical: `/shop/${slug}` },
    openGraph: { title: shop.name, images: main ? [{ url: main.url }] : undefined },
  };
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-2 border-b py-2.5 text-sm last:border-b-0">
      <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="space-y-2.5">
      <h2 className="border-l-4 border-primary pl-2 font-bold">{title}</h2>
      {children}
    </section>
  );
}

async function ShopContent({ params }: Pick<PageProps<"/shop/[slug]">, "params">) {
  const { slug } = await params;
  const shop = await getShopDetail(slug);
  if (!shop) notFound();
  const all = await getAllShopSummaries();
  const related = all.filter((s) => s.areaSlug === shop.area.slug && s.id !== shop.id).slice(0, 4);
  const images = shop.images.length ? shop.images : [{ id: 0, url: null as string | null, alt: shop.name, isMain: true, sort: 0 }];
  const hasGeo = shop.lat != null && shop.lng != null;

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { name: shop.prefecture.name, href: `/${shop.prefecture.slug}` },
          { name: shop.area.name, href: `/${shop.prefecture.slug}/${shop.area.slug}` },
          { name: shop.name },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {/* gallery */}
          <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {images.map((img) => (
              <ShopImage
                key={img.id}
                src={img.url}
                alt={img.alt ?? shop.name}
                sizes="(min-width: 768px) 600px, 90vw"
                className="aspect-[4/3] w-[88%] shrink-0 snap-center rounded-xl sm:w-[70%]"
              />
            ))}
          </div>

          {/* title */}
          <header className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <OpenBadge hours={shop.hours} />
              <span className="rounded bg-accent px-2 py-0.5 font-bold text-accent-foreground">{shop.genre}</span>
              <Link href={`/${shop.prefecture.slug}/${shop.area.slug}`} className="rounded border px-2 py-0.5 hover:border-primary">
                {shop.prefecture.shortName}・{shop.area.name}
              </Link>
              {shop.plan === "premium" && <span className="rounded bg-amber-500 px-2 py-0.5 font-bold text-white">PICKUP</span>}
            </div>
            <h1 className="text-2xl font-bold">{shop.name}</h1>
            <p className="text-xs text-muted-foreground">{shop.nameKana}</p>
            {shop.catchcopy && <p className="font-medium text-primary">{shop.catchcopy}</p>}
          </header>

          {/* key facts */}
          <ul className="grid gap-2 rounded-xl bg-muted/60 p-3 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <CreditCard className="size-4 shrink-0 text-primary" />
              <span className="font-bold">{priceFrom(shop.priceMin)}</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-primary" />
              {summarizeHours(shop.hours)}
            </li>
            <li className="flex items-center gap-2">
              <Train className="size-4 shrink-0 text-primary" />
              {shop.accessNote ?? shop.nearestStation}
            </li>
          </ul>

          {shop.coupons.length > 0 && (
            <Section title="クーポン" id="coupon">
              <ul className="space-y-2">
                {shop.coupons.map((c) => (
                  <li key={c.id} className="flex gap-3 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 p-3">
                    <Ticket className="mt-0.5 size-5 shrink-0 text-amber-600" />
                    <div className="space-y-0.5">
                      <p className="font-bold text-amber-800">{c.title}</p>
                      {c.conditions && <p className="text-xs text-amber-900/80">{c.conditions}</p>}
                      {c.validUntil && <p className="text-[11px] text-amber-900/60">有効期限：{jaDate(c.validUntil)}まで</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {shop.description && (
            <Section title="お店紹介">
              <p className="text-sm leading-relaxed whitespace-pre-line">{shop.description}</p>
            </Section>
          )}

          <Section title="料金システム">
            <ul className="divide-y rounded-xl border text-sm">
              {(shop.priceText ?? "").split(" / ").filter(Boolean).map((line) => {
                const [course, price] = line.split(" ");
                return (
                  <li key={line} className="flex justify-between px-3 py-2.5">
                    <span>{course}</span>
                    <span className="font-bold text-primary">{price}</span>
                  </li>
                );
              })}
            </ul>
            <p className="text-[11px] text-muted-foreground">※ 料金は変更になる場合があります。詳細は店舗へお問い合わせください。</p>
          </Section>

          <Section title="営業時間">
            <table className="w-full overflow-hidden rounded-xl border text-sm">
              <tbody>
                {weeklyTable(shop.hours).map((d) => (
                  <tr key={d.weekday} className="border-b last:border-b-0">
                    <th
                      className={`w-14 bg-muted/60 py-2 text-center font-bold ${d.weekday === 0 ? "text-red-600" : d.weekday === 6 ? "text-blue-600" : ""}`}
                    >
                      {d.label}
                    </th>
                    <td className={`px-3 py-2 ${d.text === "定休日" ? "text-muted-foreground" : ""}`}>{d.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>

          <Section title="店舗情報・アクセス">
            <dl className="rounded-xl border px-3">
              <InfoRow label="店名">{shop.name}</InfoRow>
              <InfoRow label="ジャンル">{shop.genre}</InfoRow>
              <InfoRow label="住所">{shop.address}</InfoRow>
              <InfoRow label="アクセス">{shop.accessNote ?? shop.nearestStation}</InfoRow>
              {shop.phone && (
                <InfoRow label="電話番号">
                  <TrackLink shopId={shop.id} type="tel" href={telHref(shop.phone)} className="font-bold text-primary underline">
                    {shop.phone}
                  </TrackLink>
                </InfoRow>
              )}
              {shop.websiteUrl && (
                <InfoRow label="公式サイト">
                  <TrackLink shopId={shop.id} type="web" href={shop.websiteUrl} className="text-primary underline">
                    {shop.websiteUrl}
                  </TrackLink>
                </InfoRow>
              )}
              {shop.licenseNo && <InfoRow label="届出番号">{shop.licenseNo}</InfoRow>}
              {shop.tags.length > 0 && (
                <InfoRow label="特徴">
                  <ul className="flex flex-wrap gap-1">
                    {shop.tags.map((t) => (
                      <li key={t.id} className="rounded bg-accent px-1.5 py-0.5 text-xs text-accent-foreground">
                        {t.name}
                      </li>
                    ))}
                  </ul>
                </InfoRow>
              )}
            </dl>
            {hasGeo && (
              <div className="space-y-1.5">
                <div className="h-64 overflow-hidden rounded-xl border">
                  <LazyShopMap points={[{ id: shop.id, lat: shop.lat!, lng: shop.lng!, title: shop.name }]} className="h-full w-full" />
                </div>
                <TrackLink shopId={shop.id} type="map" href={googleMapsUrl(shop.lat!, shop.lng!)} className="inline-flex items-center gap-1 text-sm text-primary underline">
                  <MapPin className="size-4" />
                  Googleマップで開く（経路案内）
                </TrackLink>
              </div>
            )}
          </Section>

          {shop.news.length > 0 && (
            <Section title="お知らせ">
              <ul className="divide-y rounded-xl border">
                {shop.news.map((n) => (
                  <li key={n.id} className="space-y-0.5 px-3 py-2.5">
                    <p className="text-[11px] text-muted-foreground">{shortDate(n.publishedAt)}</p>
                    <p className="text-sm font-bold">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.body}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {related.length > 0 && (
            <Section title={`${shop.area.name}の他のお店`}>
              <ul className="grid gap-2.5">
                {related.map((s) => (
                  <li key={s.id}>
                    <ShopRow shop={s} />
                  </li>
                ))}
              </ul>
              <Link href={`/${shop.prefecture.slug}/${shop.area.slug}`} className="block text-center text-sm text-primary hover:underline">
                {shop.area.name}のお店をすべて見る ›
              </Link>
            </Section>
          )}
        </div>

        {/* desktop sidebar */}
        <aside className="hidden md:block">
          <div className="sticky top-20 space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
            <p className="text-sm font-bold">{shop.name}</p>
            <p className="text-lg font-bold text-primary">{priceFrom(shop.priceMin)}</p>
            <p className="text-xs text-muted-foreground">{summarizeHours(shop.hours)}</p>
            <ShopCtaButtons shop={shop} className="grid-cols-1" />
            <p className="text-[11px] text-muted-foreground">「{siteConfig.name}を見た」とお伝えいただくとスムーズです。</p>
          </div>
        </aside>
      </div>

      <StickyCta shop={shop} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: shop.name,
          url: new URL(`/shop/${shop.slug}`, siteConfig.url).toString(),
          telephone: shop.phone ?? undefined,
          image: images.filter((i) => i.url).map((i) => new URL(i.url!, siteConfig.url).toString()),
          address: { "@type": "PostalAddress", addressCountry: "JP", addressRegion: shop.prefecture.name, streetAddress: shop.address },
          ...(hasGeo ? { geo: { "@type": "GeoCoordinates", latitude: shop.lat, longitude: shop.lng } } : {}),
          priceRange: shop.priceMin ? `¥${shop.priceMin.toLocaleString()}〜` : undefined,
          openingHoursSpecification: shop.hours.map((h) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: `https://schema.org/${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][h.weekday]}`,
            opens: h.openTime,
            closes: h.closeTime,
          })),
        }}
      />
    </div>
  );
}

// `params` and shop data must only be awaited inside <Suspense> (see ISR with Cache Components):
// awaiting them here breaks background regeneration after an admin edit invalidates the cache.
// An unknown slug therefore streams the 404 UI; generateMetadata marks it noindex.
export default function ShopPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-muted sm:w-2/3" />}>
      <ShopContent params={params} />
    </Suspense>
  );
}
