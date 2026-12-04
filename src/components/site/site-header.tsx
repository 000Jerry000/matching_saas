import Link from "next/link";
import { Search } from "lucide-react";
import { getGeoTree } from "@/lib/queries";
import { siteConfig } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const tree = await getGeoTree();
  const regions = tree.map((r) => ({
    slug: r.slug,
    name: r.name,
    prefectures: r.prefectures.map((p) => ({ slug: p.slug, shortName: p.shortName, shopCount: p.shopCount })),
  }));
  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-primary">{siteConfig.name}</span>
        </Link>
        <nav className="ml-6 hidden items-center gap-5 text-sm font-medium md:flex">
          <Link href="/search" className="hover:text-primary">条件から探す</Link>
          <Link href="/ranking" className="hover:text-primary">ランキング</Link>
          <Link href="/new" className="hover:text-primary">新着</Link>
          <Link href="/coupons" className="hover:text-primary">クーポン</Link>
          <Link href="/for-shops" className="hover:text-primary">掲載について</Link>
        </nav>
        <div className="ml-auto flex items-center">
          <Link href="/search" aria-label="お店を探す" className="rounded-lg p-2 hover:bg-muted">
            <Search className="size-5" />
          </Link>
          <MobileMenu regions={regions} />
        </div>
      </div>
    </header>
  );
}
