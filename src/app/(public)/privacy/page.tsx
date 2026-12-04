import type { Metadata } from "next";
import { ProsePage, TemplateNotice } from "@/components/site/prose-page";

export const metadata: Metadata = { title: "プライバシーポリシー", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <ProsePage title="プライバシーポリシー">
      <TemplateNotice />
      <h2>取得する情報</h2>
      <p>
        当サイトでは、サービス改善および掲載店舗への送客レポート作成のため、閲覧ページ・電話/公式サイト/地図ボタンのタップ等の
        アクセス情報を取得します。IPアドレス等は日単位でハッシュ化し、個人を特定できない形で保存します。
      </p>
      <h2>Cookieの利用</h2>
      <p>年齢確認の状態の保持、およびアクセス解析のためにCookieを利用します。</p>
      <h2>第三者提供</h2>
      <p>法令に基づく場合を除き、取得した情報を本人の同意なく第三者に提供しません。掲載店舗へは集計済みの統計情報のみを提供します。</p>
      <h2>お問い合わせ窓口</h2>
      <p className="text-muted-foreground">（運営者の連絡先を記載）</p>
    </ProsePage>
  );
}
