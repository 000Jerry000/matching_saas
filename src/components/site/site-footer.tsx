import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t bg-muted/40 pb-24 md:pb-8">
      <div className="mx-auto max-w-6xl space-y-4 px-4 pt-8 text-sm">
        <Link href="/" className="inline-block">
          <Logo />
        </Link>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground">
          <li><Link href="/about" className="hover:text-primary">当サイトについて</Link></li>
          <li><Link href="/for-shops" className="hover:text-primary">掲載をご希望の店舗様</Link></li>
          <li><Link href="/terms" className="hover:text-primary">利用規約</Link></li>
          <li><Link href="/privacy" className="hover:text-primary">プライバシーポリシー</Link></li>
        </ul>
        <p className="rounded-lg border border-primary/30 bg-background p-3 text-xs leading-relaxed text-muted-foreground">
          当サイトは18歳未満の方の閲覧を禁止しています。掲載店舗はすべて関係法令に基づく届出を行っている店舗です。
          <br />
          <strong className="text-foreground">※ 現在はデモ版です。掲載されている店舗・電話番号・住所はすべて架空のものです。</strong>
        </p>
        <p className="text-xs text-muted-foreground">© {siteConfig.name}</p>
      </div>
    </footer>
  );
}
