import type { ShopSummary } from "./queries";

/** Normalise for Japanese matching: NFKC (全角/半角), lower-case, katakana → hiragana, no spaces. */
export function normalizeJa(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

/** Every whitespace-separated term must match one of the shop's searchable fields. */
export function matchesKeyword(shop: ShopSummary, q: string): boolean {
  const terms = q.split(/[\s　]+/).map(normalizeJa).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalizeJa(
    [shop.name, shop.nameKana, shop.areaName, shop.prefName, shop.nearestStation, shop.genre, shop.catchcopy, ...shop.tags.map((t) => t.name)]
      .filter(Boolean)
      .join(" "),
  );
  return terms.every((t) => haystack.includes(t));
}
