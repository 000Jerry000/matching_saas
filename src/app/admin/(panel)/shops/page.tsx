import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { setShopStatus } from "@/app/admin/actions";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { listShops } from "@/lib/admin/queries";
import { PLAN_LABEL, shortDate } from "@/lib/format";
import { PREFECTURES } from "@/lib/geo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "店舗管理" };

const STATUS = {
  published: { label: "公開", cls: "bg-emerald-100 text-emerald-800" },
  draft: { label: "下書き", cls: "bg-muted text-muted-foreground" },
  suspended: { label: "停止", cls: "bg-red-100 text-red-800" },
} as const;

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function ShopsAdminPage({ searchParams }: PageProps<"/admin/shops">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = str(sp.q).trim();
  const status = str(sp.status);
  const pref = str(sp.pref);
  const { rows, total, page, pages } = await listShops({ q, status, pref, page: Number(str(sp.page)) || 1 });
  const pageHref = (p: number) => `/admin/shops?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...(pref && { pref }), page: String(p) })}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold">店舗管理</h1>
        <span className="text-sm text-muted-foreground">{total}件</span>
        <Link href="/admin/shops/new" className={cn(buttonVariants(), "ml-auto h-9")}>
          <Plus />
          新規登録
        </Link>
      </div>

      <form className="flex flex-wrap gap-2 rounded-xl border bg-card p-3">
        <input name="q" defaultValue={q} placeholder="店名・かな・URL名・エリア" aria-label="キーワード" className="h-9 min-w-48 flex-1 rounded-lg border bg-background px-3 text-sm" />
        <select name="pref" defaultValue={pref} aria-label="都道府県" className="h-9 rounded-lg border bg-background px-2 text-sm">
          <option value="">全都道府県</option>
          {PREFECTURES.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} aria-label="公開状態" className="h-9 rounded-lg border bg-background px-2 text-sm">
          <option value="">すべての状態</option>
          <option value="published">公開</option>
          <option value="draft">下書き</option>
          <option value="suspended">停止</option>
        </select>
        <button type="submit" className={cn(buttonVariants({ variant: "outline" }), "h-9")}>
          絞り込む
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
              <th className="px-3 py-2 font-normal">店舗</th>
              <th className="px-3 py-2 font-normal">エリア</th>
              <th className="px-3 py-2 font-normal">プラン</th>
              <th className="px-3 py-2 font-normal">状態</th>
              <th className="px-3 py-2 text-right font-normal">送客(30日)</th>
              <th className="px-3 py-2 font-normal">更新日</th>
              <th className="px-3 py-2 font-normal">操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-3 py-2">
                  <Link href={`/admin/shops/${r.id}`} className="font-medium hover:text-primary hover:underline">
                    {r.name}
                  </Link>
                  <div className="text-[11px] text-muted-foreground">/shop/{r.slug}</div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {r.prefName}・{r.areaName}
                </td>
                <td className="px-3 py-2 text-xs whitespace-nowrap">{PLAN_LABEL[r.plan]}</td>
                <td className="px-3 py-2">
                  <span className={cn("rounded px-2 py-0.5 text-xs font-bold whitespace-nowrap", STATUS[r.status].cls)}>{STATUS[r.status].label}</span>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{r.clicks30.toLocaleString()}</td>
                <td className="px-3 py-2 text-xs whitespace-nowrap text-muted-foreground">{shortDate(r.updatedAt)}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <Link href={`/admin/shops/${r.id}`} className="text-xs text-primary hover:underline">
                      編集
                    </Link>
                    <form action={setShopStatus}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={r.status === "published" ? "draft" : "published"} />
                      <button type="submit" className="rounded border px-2 py-0.5 text-xs hover:bg-muted">
                        {r.status === "published" ? "非公開にする" : "公開する"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-muted-foreground">
                  該当する店舗がありません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-sm" aria-label="ページ送り">
          {page > 1 ? <Link href={pageHref(page - 1)} className="hover:text-primary">← 前へ</Link> : <span className="text-muted-foreground">← 前へ</span>}
          <span className="tabular-nums">
            {page} / {pages}
          </span>
          {page < pages ? <Link href={pageHref(page + 1)} className="hover:text-primary">次へ →</Link> : <span className="text-muted-foreground">次へ →</span>}
        </nav>
      )}
    </div>
  );
}
