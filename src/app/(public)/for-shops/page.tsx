import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "掲載をご希望の店舗様へ",
  description: "掲載プランのご案内。無料掲載から上位表示・PICKUP枠まで、送客数レポート付き。",
  alternates: { canonical: "/for-shops" },
};

const PLANS = [
  {
    name: "無料掲載",
    price: "0円",
    features: ["店舗ページ掲載（基本情報・料金・営業時間・地図）", "エリア一覧・検索結果に表示", "月次の送客数レポート"],
  },
  {
    name: "スタンダード",
    price: "ご相談",
    highlight: true,
    features: ["無料掲載のすべて", "一覧で上位表示＋「おすすめ」バッジ", "クーポン・お知らせ掲載", "写真枚数の追加"],
  },
  {
    name: "プレミアム",
    price: "ご相談",
    features: ["スタンダードのすべて", "トップページ「PICKUP」枠に掲載", "一覧の最上位に表示", "電話・サイト誘導数の詳細レポート"],
  },
];

export default function ForShopsPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ name: "掲載をご希望の店舗様へ" }]} />
      <header className="space-y-1 text-center">
        <h1 className="text-2xl font-bold">掲載をご希望の店舗様へ</h1>
        <p className="text-sm text-muted-foreground">エリアで探すユーザーに、お店の魅力をまっすぐ届けます。</p>
      </header>
      <ul className="grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <li key={p.name} className={cn("space-y-3 rounded-2xl border bg-card p-5", p.highlight && "border-2 border-primary shadow-lg")}>
            {p.highlight && <p className="text-xs font-bold text-primary">人気No.1</p>}
            <h2 className="text-lg font-bold">{p.name}</h2>
            <p className="text-2xl font-bold text-primary">{p.price}</p>
            <ul className="space-y-1.5 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-1.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {f}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <section className="space-y-2 rounded-2xl bg-muted/60 p-5 text-sm">
        <h2 className="font-bold">掲載の流れ</h2>
        <ol className="ml-5 list-decimal space-y-1">
          <li>お問い合わせ（届出確認書の写しをご用意ください）</li>
          <li>掲載内容のヒアリング・審査</li>
          <li>店舗ページ作成・公開（最短翌営業日）</li>
          <li>店舗管理画面から営業時間・料金・お知らせを随時更新</li>
        </ol>
        <p className="pt-2 text-xs text-muted-foreground">※ お問い合わせフォームは本公開時に設置します（デモ版では送信できません）。</p>
      </section>
    </div>
  );
}
