import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { jaDate } from "@/lib/format";
import { getActiveCoupons } from "@/lib/queries";

export const metadata: Metadata = {
  title: "クーポン一覧",
  description: "当サイト限定のお得なクーポンを掲載中。ご予約時に「サイトを見た」とお伝えください。",
  alternates: { canonical: "/coupons" },
};

export default async function CouponsPage() {
  const coupons = await getActiveCoupons();
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ name: "クーポン" }]} />
      <header>
        <h1 className="text-xl font-bold">クーポン一覧</h1>
        <p className="mt-1 text-sm text-muted-foreground">{coupons.length}件のクーポンが利用できます。</p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <li key={c.id}>
            <Link href={`/shop/${c.shopSlug}#coupon`} className="flex h-full gap-3 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 p-3 hover:bg-amber-100">
              <Ticket className="mt-0.5 size-5 shrink-0 text-amber-600" />
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] text-amber-900/70">
                  {c.prefName}・{c.areaName}
                </p>
                <p className="truncate font-bold">{c.shopName}</p>
                <p className="text-sm font-bold text-amber-800">{c.title}</p>
                {c.validUntil && <p className="text-[11px] text-amber-900/60">{jaDate(c.validUntil)}まで</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
