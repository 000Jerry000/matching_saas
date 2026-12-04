import type { Metadata } from "next";
import { ShopRow } from "@/components/shop/shop-card";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { getAllShopSummaries } from "@/lib/queries";

export const metadata: Metadata = {
  title: "新着店舗",
  description: "新しく掲載されたお店の一覧です。",
  alternates: { canonical: "/new" },
};

export default async function NewShopsPage() {
  const shops = (await getAllShopSummaries())
    .filter((s) => s.publishedAt)
    .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))
    .slice(0, 30);
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ name: "新着店舗" }]} />
      <h1 className="text-xl font-bold">新着店舗</h1>
      <ul className="grid gap-2.5 lg:grid-cols-2">
        {shops.map((s) => (
          <li key={s.id}>
            <ShopRow shop={s} />
          </li>
        ))}
      </ul>
    </div>
  );
}
