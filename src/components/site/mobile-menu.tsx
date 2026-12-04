"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type MenuRegion = { slug: string; name: string; prefectures: { slug: string; shortName: string; shopCount: number }[] };

export function MobileMenu({ regions }: { regions: MenuRegion[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="icon" aria-label="メニューを開く" onClick={() => setOpen(true)}>
        <Menu className="size-5" />
      </Button>
      <SheetContent side="right" className="w-[85vw] overflow-y-auto sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>メニュー</SheetTitle>
        </SheetHeader>
        <nav className="space-y-5 px-4 pb-8 text-sm">
          <ul className="grid grid-cols-2 gap-2">
            {[
              ["/search", "条件から探す"],
              ["/search?open=1", "営業中のお店"],
              ["/ranking", "人気ランキング"],
              ["/new", "新着店舗"],
              ["/coupons", "クーポン"],
              ["/for-shops", "掲載をご希望の方"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block rounded-lg border px-3 py-2.5 font-medium hover:border-primary">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          {regions.map((r) => (
            <section key={r.slug} className="space-y-1.5">
              <h3 className="text-xs font-bold text-muted-foreground">{r.name}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {r.prefectures.map((p) => (
                  <li key={p.slug}>
                    {p.shopCount > 0 ? (
                      <Link href={`/${p.slug}`} onClick={close} className="block rounded-md bg-accent px-2.5 py-1 text-accent-foreground">
                        {p.shortName}
                      </Link>
                    ) : (
                      <span className="block rounded-md bg-muted px-2.5 py-1 text-muted-foreground/60">{p.shortName}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
