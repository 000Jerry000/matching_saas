import type { Metadata } from "next";
import Link from "next/link";
import { ClicksChart } from "@/components/admin/clicks-chart";
import { StatTile } from "@/components/admin/stat-tile";
import { getDashboardStats } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/auth";
import { PLAN_LABEL } from "@/lib/format";

export const metadata: Metadata = { title: "ダッシュボード" };

export default async function DashboardPage() {
  await requireAdmin();
  const s = await getDashboardStats();
  const pct = s.prev30 ? ((s.total30 - s.prev30) / s.prev30) * 100 : 0;
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">ダッシュボード</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="掲載中の店舗" value={s.published} note={`下書き ${s.draft}・停止 ${s.suspended}`} />
        <StatTile label="送客数（直近30日）" value={s.total30} delta={s.prev30 ? { pct, vs: "前30日比" } : undefined} />
        <StatTile label="電話タップ（直近30日）" value={s.tel30} />
        <StatTile label="公式サイト・地図（直近30日）" value={s.web30 + s.map30} note={`サイト ${s.web30.toLocaleString()}・地図 ${s.map30.toLocaleString()}`} />
      </div>

      <section className="rounded-xl border bg-card p-4">
        <h2 className="font-bold">日別送客数</h2>
        <p className="mb-3 text-xs text-muted-foreground">電話・公式サイト・地図ボタンのタップ合計（直近30日・日本時間）</p>
        <ClicksChart data={s.daily} />
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h2 className="mb-3 font-bold">送客数 上位10店舗（直近30日）</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="py-2 pr-2 font-normal">#</th>
                <th className="py-2 pr-2 font-normal">店舗</th>
                <th className="py-2 pr-2 font-normal">プラン</th>
                <th className="py-2 pr-2 text-right font-normal">電話</th>
                <th className="py-2 pr-2 text-right font-normal">サイト</th>
                <th className="py-2 pr-2 text-right font-normal">地図</th>
                <th className="py-2 text-right font-normal">合計</th>
              </tr>
            </thead>
            <tbody>
              {s.top.map((t, i) => (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="py-2 pr-2 text-muted-foreground">{i + 1}</td>
                  <td className="py-2 pr-2">
                    <Link href={`/admin/shops/${t.id}`} className="font-medium hover:text-primary hover:underline">
                      {t.name}
                    </Link>
                    <span className="ml-1.5 text-xs text-muted-foreground">{t.areaName}</span>
                  </td>
                  <td className="py-2 pr-2 text-xs">{PLAN_LABEL[t.plan]}</td>
                  <td className="py-2 pr-2 text-right">{t.tel}</td>
                  <td className="py-2 pr-2 text-right">{t.web}</td>
                  <td className="py-2 pr-2 text-right">{t.map}</td>
                  <td className="py-2 text-right font-semibold">{t.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">※ 店舗別の月次レポート（PDF/メール送付）は Phase 2 で対応予定です。</p>
      </section>
    </div>
  );
}
