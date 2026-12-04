import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: { default: "管理画面", template: "%s｜管理画面" },
  robots: { index: false, follow: false },
};

/** Everything under /admin reads cookies (request-time), so it all streams inside this boundary. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-muted/30">
      <Suspense fallback={<p className="p-8 text-sm text-muted-foreground">読み込み中…</p>}>{children}</Suspense>
    </div>
  );
}
