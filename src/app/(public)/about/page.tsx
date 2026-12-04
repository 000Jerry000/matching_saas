import type { Metadata } from "next";
import { ProsePage } from "@/components/site/prose-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "当サイトについて", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <ProsePage title="当サイトについて">
      <p>
        {siteConfig.name}は、全国の店舗を都道府県・エリア別に掲載し、料金・営業時間・アクセス・クーポンなどの情報を比較して、
        目的のお店までスムーズにご案内するポータルサイトです。
      </p>
      <h2>ご利用にあたって</h2>
      <ul>
        <li>18歳未満の方はご利用いただけません。</li>
        <li>掲載情報は各店舗から提供されたものです。最新の情報は各店舗へ直接お問い合わせください。</li>
        <li>ご予約の際は「{siteConfig.name}を見た」とお伝えいただくとスムーズです。</li>
      </ul>
      <h2>運営者情報</h2>
      <p className="text-muted-foreground">（運営会社名・所在地・連絡先を記載）</p>
    </ProsePage>
  );
}
