import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { JsonLd } from "./json-ld";

export type Crumb = { name: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "トップ", href: "/" }, ...items];
  return (
    <nav aria-label="パンくずリスト" className="overflow-x-auto text-xs text-muted-foreground">
      <ol className="flex items-center gap-1 whitespace-nowrap">
        {all.map((c, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3" />}
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="hover:text-primary hover:underline">
                {c.name}
              </Link>
            ) : (
              <span aria-current={i === all.length - 1 ? "page" : undefined}>{c.name}</span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            ...(c.href ? { item: new URL(c.href, siteConfig.url).toString() } : {}),
          })),
        }}
      />
    </nav>
  );
}
