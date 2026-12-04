import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { LogoMark, Wordmark } from "@/components/site/logo";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 text-sm">
          <Link href="/admin" className="flex shrink-0 items-center gap-1.5" aria-label="管理画面トップ">
            <LogoMark className="h-7" />
            <Wordmark tagline={false} className="[&>span]:text-lg" />
            <span className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">管理</span>
          </Link>
          <nav className="flex gap-4">
            <Link href="/admin" className="hover:text-primary">ダッシュボード</Link>
            <Link href="/admin/shops" className="hover:text-primary">店舗管理</Link>
            <Link href="/" target="_blank" className="hidden text-muted-foreground hover:text-primary sm:inline">サイトを見る ↗</Link>
          </nav>
          <form action={logout} className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">{admin.email}</span>
            <button type="submit" className="rounded-lg border px-3 py-1.5 text-xs hover:bg-muted">
              ログアウト
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </>
  );
}
