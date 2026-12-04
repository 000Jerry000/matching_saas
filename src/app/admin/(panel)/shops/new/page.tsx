import type { Metadata } from "next";
import { ShopForm } from "@/components/admin/shop-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getShopFormOptions } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "店舗の新規登録" };

export default async function NewShopPage() {
  await requireAdmin();
  const options = await getShopFormOptions();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">店舗の新規登録</h1>
      <ShopForm
        options={options}
        shop={{
          slug: "", name: "", nameKana: "", prefectureId: null, areaId: null, genre: "中級店", catchcopy: null, description: null,
          address: "", nearestStation: null, accessNote: null, phone: null, websiteUrl: null, priceMin: null, priceText: null,
          licenseNo: null, lat: null, lng: null, plan: "free", status: "draft", tagIds: [], hours: [],
        }}
      />
    </div>
  );
}
