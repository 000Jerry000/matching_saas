import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopForm } from "@/components/admin/shop-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getShopForEdit, getShopFormOptions } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "店舗の編集" };

export default async function EditShopPage({ params, searchParams }: PageProps<"/admin/shops/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [shop, options, sp] = await Promise.all([getShopForEdit(id), getShopFormOptions(), searchParams]);
  if (!shop) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">
        店舗の編集<span className="ml-2 text-base font-normal text-muted-foreground">{shop.name}</span>
      </h1>
      {sp.created === "1" && (
        <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">登録しました。仮の写真を設定しています。</p>
      )}
      <ShopForm
        options={options}
        shop={{ ...shop, images: shop.images.map((i) => ({ id: i.id, url: i.url })) }}
      />
    </div>
  );
}
