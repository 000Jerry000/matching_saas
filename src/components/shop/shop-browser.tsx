"use client";

import { useMemo, useState } from "react";
import { List, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { isOpenAt } from "@/lib/hours";
import type { ShopSummary } from "@/lib/queries";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { LazyShopMap } from "./lazy-map";
import { ShopRow } from "./shop-card";

export type SortKey = "recommended" | "popular" | "new" | "price_asc" | "price_desc";
export type BrowserFilters = {
  openNow: boolean;
  genres: string[];
  tags: string[];
  areas: string[];
  priceMax: number | null;
  couponOnly: boolean;
};

const SORTS: { key: SortKey; label: string }[] = [
  { key: "recommended", label: "おすすめ順" },
  { key: "popular", label: "人気順" },
  { key: "new", label: "新着順" },
  { key: "price_asc", label: "料金が安い順" },
  { key: "price_desc", label: "料金が高い順" },
];
const GENRES = ["大衆店", "中級店", "高級店"];
const PRICE_CAPS = [15000, 30000, 50000];
const PAGE = 20;

export const EMPTY_FILTERS: BrowserFilters = { openNow: false, genres: [], tags: [], areas: [], priceMax: null, couponOnly: false };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary/50",
      )}
    >
      {children}
    </button>
  );
}

const toggle = (xs: string[], x: string) => (xs.includes(x) ? xs.filter((v) => v !== x) : [...xs, x]);

export function ShopBrowser({
  shops,
  tags,
  areaOptions,
  initialFilters,
  initialSort = "recommended",
  emptyMessage = "条件に合うお店が見つかりませんでした。",
}: {
  shops: ShopSummary[];
  tags: { slug: string; name: string }[];
  /** When given (prefecture page), shows an area filter. */
  areaOptions?: { slug: string; name: string }[];
  initialFilters?: Partial<BrowserFilters>;
  initialSort?: SortKey;
  emptyMessage?: string;
}) {
  const [filters, setFilters] = useState<BrowserFilters>({ ...EMPTY_FILTERS, ...initialFilters });
  const [draft, setDraft] = useState<BrowserFilters>(filters);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [view, setView] = useState<"list" | "map">("list");
  const [limit, setLimit] = useState(PAGE);
  const now = useNow();

  const results = useMemo(() => {
    const out = shops.filter(
      (s) =>
        (!filters.openNow || !now || isOpenAt(s.hours, now)) &&
        (filters.genres.length === 0 || filters.genres.includes(s.genre)) &&
        (filters.areas.length === 0 || filters.areas.includes(s.areaSlug)) &&
        (filters.priceMax == null || (s.priceMin ?? Infinity) <= filters.priceMax) &&
        (!filters.couponOnly || s.hasCoupon) &&
        filters.tags.every((t) => s.tags.some((st) => st.slug === t)),
    );
    const by: Record<SortKey, (a: ShopSummary, b: ShopSummary) => number> = {
      recommended: () => 0, // input is already in recommended order
      popular: (a, b) => b.clicks30 - a.clicks30,
      new: (a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
      price_asc: (a, b) => (a.priceMin ?? Infinity) - (b.priceMin ?? Infinity),
      price_desc: (a, b) => (b.priceMin ?? 0) - (a.priceMin ?? 0),
    };
    return sort === "recommended" ? out : [...out].sort(by[sort]);
  }, [shops, filters, sort, now]);

  const activeCount =
    Number(filters.openNow) +
    filters.genres.length +
    filters.tags.length +
    filters.areas.length +
    Number(filters.priceMax != null) +
    Number(filters.couponOnly);

  const apply = (f: BrowserFilters) => {
    setFilters(f);
    setLimit(PAGE);
  };

  const activeChips: { label: string; clear: () => void }[] = [
    ...(filters.openNow ? [{ label: "営業中", clear: () => apply({ ...filters, openNow: false }) }] : []),
    ...(filters.couponOnly ? [{ label: "クーポンあり", clear: () => apply({ ...filters, couponOnly: false }) }] : []),
    ...(filters.priceMax != null
      ? [{ label: `〜${filters.priceMax.toLocaleString()}円`, clear: () => apply({ ...filters, priceMax: null }) }]
      : []),
    ...filters.genres.map((g) => ({ label: g, clear: () => apply({ ...filters, genres: toggle(filters.genres, g) }) })),
    ...filters.areas.map((a) => ({
      label: areaOptions?.find((o) => o.slug === a)?.name ?? a,
      clear: () => apply({ ...filters, areas: toggle(filters.areas, a) }),
    })),
    ...filters.tags.map((t) => ({
      label: tags.find((o) => o.slug === t)?.name ?? t,
      clear: () => apply({ ...filters, tags: toggle(filters.tags, t) }),
    })),
  ];

  const points = results
    .filter((s) => s.lat != null && s.lng != null)
    .map((s) => ({ id: s.id, lat: s.lat!, lng: s.lng!, title: s.name, href: `/shop/${s.slug}`, subtitle: `${s.areaName}・${s.genre}` }));

  return (
    <div className="space-y-3">
      {/* toolbar */}
      <div className="sticky top-14 z-20 -mx-4 flex items-center gap-2 border-b bg-background/95 px-4 py-2 backdrop-blur">
        <p className="text-sm">
          <span className="text-lg font-bold text-primary">{results.length}</span>
          <span className="text-muted-foreground"> 件</span>
        </p>
        <div className="ml-auto flex items-center gap-1.5">
          <label className="sr-only" htmlFor="sort">
            並び替え
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-8 rounded-lg border bg-background px-2 text-sm"
          >
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
          <Button
            variant={activeCount ? "default" : "outline"}
            onClick={() => {
              setDraft(filters);
              setSheetOpen(true);
            }}
          >
            <SlidersHorizontal />
            絞り込み{activeCount ? `(${activeCount})` : ""}
          </Button>
          <div className="flex rounded-lg border p-0.5" role="group" aria-label="表示切替">
            <button
              type="button"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={cn("rounded-md p-1.5", view === "list" && "bg-muted")}
            >
              <List className="size-4" />
              <span className="sr-only">リスト</span>
            </button>
            <button
              type="button"
              aria-pressed={view === "map"}
              onClick={() => setView("map")}
              className={cn("rounded-md p-1.5", view === "map" && "bg-muted")}
            >
              <MapIcon className="size-4" />
              <span className="sr-only">地図</span>
            </button>
          </div>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeChips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={c.clear}
              className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs text-accent-foreground"
            >
              {c.label}
              <X className="size-3" />
            </button>
          ))}
          <button type="button" onClick={() => apply(EMPTY_FILTERS)} className="text-xs text-muted-foreground underline">
            すべて解除
          </button>
        </div>
      )}

      {results.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>
      ) : view === "map" ? (
        <div className="h-[60vh] overflow-hidden rounded-xl border">
          <LazyShopMap points={points} zoom={14} className="h-full w-full" />
        </div>
      ) : (
        <>
          <ul className="grid gap-2.5 lg:grid-cols-2">
            {results.slice(0, limit).map((s) => (
              <li key={s.id}>
                <ShopRow shop={s} />
              </li>
            ))}
          </ul>
          {results.length > limit && (
            <Button variant="outline" className="h-10 w-full" onClick={() => setLimit((l) => l + PAGE)}>
              もっと見る（残り{results.length - limit}件）
            </Button>
          )}
        </>
      )}

      {/* filter sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>絞り込み</SheetTitle>
          </SheetHeader>
          <div className="space-y-5 overflow-y-auto px-4">
            <section className="space-y-2">
              <h4 className="text-xs font-bold text-muted-foreground">こだわり</h4>
              <div className="flex flex-wrap gap-2">
                <Chip active={draft.openNow} onClick={() => setDraft({ ...draft, openNow: !draft.openNow })}>
                  今すぐ営業中
                </Chip>
                <Chip active={draft.couponOnly} onClick={() => setDraft({ ...draft, couponOnly: !draft.couponOnly })}>
                  クーポンあり
                </Chip>
              </div>
            </section>
            {areaOptions && areaOptions.length > 1 && (
              <section className="space-y-2">
                <h4 className="text-xs font-bold text-muted-foreground">エリア</h4>
                <div className="flex flex-wrap gap-2">
                  {areaOptions.map((a) => (
                    <Chip key={a.slug} active={draft.areas.includes(a.slug)} onClick={() => setDraft({ ...draft, areas: toggle(draft.areas, a.slug) })}>
                      {a.name}
                    </Chip>
                  ))}
                </div>
              </section>
            )}
            <section className="space-y-2">
              <h4 className="text-xs font-bold text-muted-foreground">ジャンル</h4>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <Chip key={g} active={draft.genres.includes(g)} onClick={() => setDraft({ ...draft, genres: toggle(draft.genres, g) })}>
                    {g}
                  </Chip>
                ))}
              </div>
            </section>
            <section className="space-y-2">
              <h4 className="text-xs font-bold text-muted-foreground">料金（最低料金）</h4>
              <div className="flex flex-wrap gap-2">
                <Chip active={draft.priceMax == null} onClick={() => setDraft({ ...draft, priceMax: null })}>
                  指定なし
                </Chip>
                {PRICE_CAPS.map((p) => (
                  <Chip key={p} active={draft.priceMax === p} onClick={() => setDraft({ ...draft, priceMax: p })}>
                    〜{p.toLocaleString()}円
                  </Chip>
                ))}
              </div>
            </section>
            <section className="space-y-2">
              <h4 className="text-xs font-bold text-muted-foreground">特徴</h4>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Chip key={t.slug} active={draft.tags.includes(t.slug)} onClick={() => setDraft({ ...draft, tags: toggle(draft.tags, t.slug) })}>
                    {t.name}
                  </Chip>
                ))}
              </div>
            </section>
          </div>
          <SheetFooter className="flex-row border-t">
            <Button variant="outline" className="h-10 flex-1" onClick={() => setDraft(EMPTY_FILTERS)}>
              クリア
            </Button>
            <Button
              className="h-10 flex-[2]"
              onClick={() => {
                apply(draft);
                setSheetOpen(false);
              }}
            >
              この条件で表示
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
