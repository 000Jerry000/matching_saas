import Image from "next/image";
import Link from "next/link";
import { MapPin, Ticket } from "lucide-react";
import { summarizeHours } from "@/lib/hours";
import { priceFrom } from "@/lib/format";
import type { ShopSummary } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { OpenBadge } from "./open-badge";

export function ShopImage({ src, alt, className, sizes }: { src: string | null; alt: string; className?: string; sizes: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {src && (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" unoptimized={src.endsWith(".svg")} />
      )}
    </div>
  );
}

function PlanRibbon({ plan }: { plan: ShopSummary["plan"] }) {
  if (plan === "free") return null;
  return (
    <span
      className={cn(
        "absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow",
        plan === "premium" ? "bg-amber-500" : "bg-primary",
      )}
    >
      {plan === "premium" ? "PICKUP" : "おすすめ"}
    </span>
  );
}

/** Horizontal card used in lists (area / prefecture / search). */
export function ShopRow({ shop, rank }: { shop: ShopSummary; rank?: number }) {
  return (
    <Link
      href={`/shop/${shop.slug}`}
      className="group flex gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <div className="relative shrink-0">
        <ShopImage src={shop.mainImage} alt={shop.name} sizes="128px" className="size-24 rounded-lg sm:size-32" />
        <PlanRibbon plan={shop.plan} />
        {rank != null && (
          <span
            className={cn(
              "absolute -top-1.5 -left-1.5 flex size-7 items-center justify-center rounded-full text-sm font-bold text-white shadow",
              rank === 1 ? "bg-amber-500" : rank === 2 ? "bg-slate-400" : rank === 3 ? "bg-orange-700" : "bg-foreground/70",
            )}
          >
            {rank}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <OpenBadge hours={shop.hours} />
          {shop.isNew && <span className="rounded bg-sky-600 px-1.5 text-[11px] font-bold text-white">NEW</span>}
          <span className="text-[11px] text-muted-foreground">
            {shop.areaName}・{shop.genre}
          </span>
        </div>
        <h3 className="truncate font-bold group-hover:text-primary">{shop.name}</h3>
        {shop.catchcopy && <p className="line-clamp-1 text-xs text-muted-foreground sm:line-clamp-2">{shop.catchcopy}</p>}
        <p className="text-sm font-bold text-primary">{priceFrom(shop.priceMin)}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
          <span className="truncate">{summarizeHours(shop.hours)}</span>
          {shop.nearestStation && (
            <span className="inline-flex items-center gap-0.5">
              <MapPin className="size-3" />
              {shop.nearestStation}
            </span>
          )}
          {shop.hasCoupon && (
            <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
              <Ticket className="size-3" />
              クーポン
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Compact vertical card for grids/carousels (top page). */
export function ShopTile({ shop }: { shop: ShopSummary }) {
  return (
    <Link href={`/shop/${shop.slug}`} className="group block w-40 shrink-0 sm:w-auto">
      <div className="relative">
        <ShopImage src={shop.mainImage} alt={shop.name} sizes="(min-width: 640px) 200px, 160px" className="aspect-[4/3] rounded-lg" />
        <PlanRibbon plan={shop.plan} />
        {shop.isNew && (
          <span className="absolute top-1.5 right-1.5 rounded bg-sky-600 px-1.5 text-[10px] font-bold text-white">NEW</span>
        )}
      </div>
      <div className="mt-1.5 space-y-0.5">
        <p className="text-[11px] text-muted-foreground">
          {shop.prefName.replace(/[都府県]$/, "")}・{shop.areaName}
        </p>
        <h3 className="truncate text-sm font-bold group-hover:text-primary">{shop.name}</h3>
        <p className="text-xs font-bold text-primary">{priceFrom(shop.priceMin)}</p>
      </div>
    </Link>
  );
}
