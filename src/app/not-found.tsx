import Link from "next/link";
import { LogoMark } from "@/components/site/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <LogoMark className="h-14 opacity-90" />
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="font-bold">ページが見つかりません</h1>
      <p className="text-sm text-muted-foreground">お探しのページは移動または削除された可能性があります。</p>
      <Link href="/" className="mt-2 rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">
        トップへ戻る
      </Link>
    </main>
  );
}
