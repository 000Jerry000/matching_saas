import { cn } from "cn";
import { siteConfig } from "@/lib/site";

/**
 * Brand mark: a map pin (find a shop by place) with a heart. Two-tone rose, no gradients or ids,
 * so it can render any number of times on a page. Matches src/app/icon.svg (the favicon tile).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="8 2 48 60" aria-hidden="true" focusable="false" className={cn("h-8 w-auto shrink-0", className)}>
      <path d="M32 4C19.85 4 10 13.85 10 26c0 15.5 22 34 22 34s22-18.5 22-34C54 13.85 44.15 4 32 4Z" fill="#e11d48" />
      <path d="M32 4c12.15 0 22 9.85 22 22 0 15.5-22 34-22 34Z" fill="#be123c" />
      <path
        d="M32 36s-11-6.6-11-13.6c0-3.6 2.8-6 6-6 2.2 0 4 1.3 5 3.1 1-1.8 2.8-3.1 5-3.1 3.2 0 6 2.4 6 6 0 7-11 13.6-11 13.6Z"
        fill="#fff"
      />
    </svg>
  );
}

/** Wordmark: 店舗 + rose ナビ, optionally with the tagline above it. */
export function Wordmark({ tagline = true, className }: { tagline?: boolean; className?: string }) {
  const { primary, accent, tagline: text } = siteConfig.logo;
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      {tagline && <span className="mb-0.5 text-[10px] font-medium tracking-wider text-muted-foreground">{text}</span>}
      <span className="text-xl font-bold tracking-tight">
        {primary}
        <span className="text-primary">{accent}</span>
      </span>
    </span>
  );
}

/** Full lockup (mark + wordmark). The accessible name is the site name. */
export function Logo({ tagline = true, className }: { tagline?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)} role="img" aria-label={siteConfig.name}>
      <LogoMark />
      <Wordmark tagline={tagline} />
    </span>
  );
}
