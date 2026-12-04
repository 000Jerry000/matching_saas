import { Globe, MapPin, Phone } from "lucide-react";
import { googleMapsUrl, telHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TrackLink } from "./track-link";

type CtaShop = { id: number; phone: string | null; websiteUrl: string | null; lat: number | null; lng: number | null };

/** The three 送客 actions. Every tap is recorded in click_events. */
export function ShopCtaButtons({ shop, className }: { shop: CtaShop; className?: string }) {
  return (
    <div className={cn("grid grid-cols-[2fr_1.4fr_1fr] gap-2", className)}>
      {shop.phone && (
        <TrackLink
          shopId={shop.id}
          type="tel"
          href={telHref(shop.phone)}
          className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-primary font-bold text-primary-foreground shadow hover:bg-primary/90"
        >
          <Phone className="size-4" />
          電話する
        </TrackLink>
      )}
      {shop.websiteUrl && (
        <TrackLink
          shopId={shop.id}
          type="web"
          href={shop.websiteUrl}
          className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-foreground text-sm font-bold text-background hover:bg-foreground/85"
        >
          <Globe className="size-4" />
          公式サイト
        </TrackLink>
      )}
      {shop.lat != null && shop.lng != null && (
        <TrackLink
          shopId={shop.id}
          type="map"
          href={googleMapsUrl(shop.lat, shop.lng)}
          className="flex h-12 items-center justify-center gap-1 rounded-xl border bg-background text-sm font-bold hover:bg-muted"
        >
          <MapPin className="size-4" />
          地図
        </TrackLink>
      )}
    </div>
  );
}

/** Fixed bottom bar on phones (most traffic); hidden on desktop where the sidebar card shows the same buttons. */
export function StickyCta({ shop }: { shop: CtaShop }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <ShopCtaButtons shop={shop} />
    </div>
  );
}
