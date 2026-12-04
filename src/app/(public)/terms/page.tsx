import type { Metadata } from "next";
import { ProsePage, TemplateNotice } from "@/components/site/prose-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "利用規約", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <ProsePage title="利用規約">
      <TemplateNotice />
      <p>本規約は、{siteConfig.name}（以下「当サイト」）の利用条件を定めるものです。</p>
      <h2>第1条（年齢制限）</h2>
      <p>当サイトは18歳未満の方の利用を禁止します。</p>
      <h2>第2条（掲載情報）</h2>
      <p>掲載情報は各店舗の責任において提供されるものであり、当サイトはその正確性・完全性を保証しません。</p>
      <h2>第3条（禁止事項）</h2>
      <ul>
        <li>法令または公序良俗に反する行為</li>
        <li>当サイトの運営を妨げる行為（自動収集・過度なアクセス等）</li>
        <li>掲載情報の無断転載・二次利用</li>
      </ul>
      <h2>第4条（免責）</h2>
      <p>当サイトの利用により生じた損害について、当サイトは故意または重過失がある場合を除き責任を負いません。</p>
    </ProsePage>
  );
}
