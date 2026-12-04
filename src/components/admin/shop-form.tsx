"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { saveShop, type SaveShopState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { WEEKDAY_LABELS } from "@/lib/hours";
import { cn } from "@/lib/utils";

type Options = {
  prefectures: { id: number; name: string; slug: string }[];
  areas: { id: number; prefectureId: number; name: string }[];
  tags: { id: number; name: string }[];
};

export type ShopFormValues = {
  id?: number;
  slug: string;
  name: string;
  nameKana: string;
  prefectureId: number | null;
  areaId: number | null;
  genre: string;
  catchcopy: string | null;
  description: string | null;
  address: string;
  nearestStation: string | null;
  accessNote: string | null;
  phone: string | null;
  websiteUrl: string | null;
  priceMin: number | null;
  priceText: string | null;
  licenseNo: string | null;
  lat: number | null;
  lng: number | null;
  plan: "free" | "standard" | "premium";
  status: "draft" | "published" | "suspended";
  tagIds: number[];
  hours: { weekday: number; openTime: string; closeTime: string }[];
  images?: { id: number; url: string }[];
};

const inputCls = "h-9 w-full rounded-lg border bg-background px-3 text-sm aria-invalid:border-destructive";

function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={name} className="text-xs font-bold">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function ShopForm({ options, shop }: { options: Options; shop: ShopFormValues }) {
  const [state, action, pending] = useActionState<SaveShopState, FormData>(saveShop, {});
  const [prefId, setPrefId] = useState<number | null>(shop.prefectureId);
  const areas = options.areas.filter((a) => a.prefectureId === prefId);
  const err = (k: string) => state.fieldErrors?.[k];
  const inv = (k: string) => (err(k) ? { "aria-invalid": true as const, "aria-describedby": `${k}-error` } : {});

  return (
    <form
      className="space-y-6"
      // Submit via a transition rather than <form action>: React 19 resets a form after an action,
      // which would wipe the user's input whenever validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      {shop.id && <input type="hidden" name="id" value={shop.id} />}

      {state.error && <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{state.error}</p>}
      {state.saved && (
        <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">
          保存しました。公開ページにも即時反映されています。
        </p>
      )}

      <section className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-bold sm:col-span-2">基本情報</h2>
        <Field label="店名" name="name" error={err("name")} required>
          <input id="name" name="name" defaultValue={shop.name} className={inputCls} {...inv("name")} />
        </Field>
        <Field label="店名（かな）" name="nameKana" error={err("nameKana")} required>
          <input id="nameKana" name="nameKana" defaultValue={shop.nameKana} className={inputCls} {...inv("nameKana")} />
        </Field>
        <Field label="URL名（スラッグ）" name="slug" error={err("slug")} hint="店舗ページのURL：/shop/〇〇（半角英数字・ハイフン）" required>
          <input id="slug" name="slug" defaultValue={shop.slug} className={inputCls} {...inv("slug")} />
        </Field>
        <Field label="ジャンル" name="genre" error={err("genre")} required>
          <select id="genre" name="genre" defaultValue={shop.genre} className={inputCls}>
            {["大衆店", "中級店", "高級店"].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
        <Field label="都道府県" name="prefectureId" error={err("prefectureId")} required>
          <select
            id="prefectureId"
            name="prefectureId"
            value={prefId ?? ""}
            onChange={(e) => setPrefId(Number(e.target.value) || null)}
            className={inputCls}
            {...inv("prefectureId")}
          >
            <option value="">選択してください</option>
            {options.prefectures.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="エリア" name="areaId" error={err("areaId")} hint={prefId && areas.length === 0 ? "この都道府県にはエリアが未登録です" : undefined} required>
          <select key={prefId ?? 0} id="areaId" name="areaId" defaultValue={shop.areaId ?? ""} className={inputCls} {...inv("areaId")}>
            <option value="">選択してください</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="キャッチコピー" name="catchcopy" error={err("catchcopy")} className="sm:col-span-2">
          <input id="catchcopy" name="catchcopy" defaultValue={shop.catchcopy ?? ""} maxLength={80} className={inputCls} />
        </Field>
        <Field label="お店紹介" name="description" error={err("description")} className="sm:col-span-2">
          <textarea id="description" name="description" defaultValue={shop.description ?? ""} rows={5} className="w-full rounded-lg border bg-background p-3 text-sm" />
        </Field>
      </section>

      <section className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-bold sm:col-span-2">連絡先・アクセス</h2>
        <Field label="電話番号" name="phone" error={err("phone")} hint="例：03-1234-5678">
          <input id="phone" name="phone" type="tel" defaultValue={shop.phone ?? ""} className={inputCls} {...inv("phone")} />
        </Field>
        <Field label="公式サイトURL" name="websiteUrl" error={err("websiteUrl")}>
          <input id="websiteUrl" name="websiteUrl" type="url" defaultValue={shop.websiteUrl ?? ""} className={inputCls} {...inv("websiteUrl")} />
        </Field>
        <Field label="住所" name="address" error={err("address")} required className="sm:col-span-2">
          <input id="address" name="address" defaultValue={shop.address} className={inputCls} {...inv("address")} />
        </Field>
        <Field label="最寄り駅" name="nearestStation" error={err("nearestStation")}>
          <input id="nearestStation" name="nearestStation" defaultValue={shop.nearestStation ?? ""} className={inputCls} />
        </Field>
        <Field label="アクセス補足" name="accessNote" error={err("accessNote")} hint="例：三ノ輪駅より無料送迎あり">
          <input id="accessNote" name="accessNote" defaultValue={shop.accessNote ?? ""} className={inputCls} />
        </Field>
        <Field label="緯度" name="lat" error={err("lat")} hint="地図表示に使用（Phase 2で住所から自動取得）">
          <input id="lat" name="lat" inputMode="decimal" defaultValue={shop.lat ?? ""} className={inputCls} {...inv("lat")} />
        </Field>
        <Field label="経度" name="lng" error={err("lng")}>
          <input id="lng" name="lng" inputMode="decimal" defaultValue={shop.lng ?? ""} className={inputCls} {...inv("lng")} />
        </Field>
      </section>

      <section className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-bold sm:col-span-2">料金</h2>
        <Field label="最低料金（円）" name="priceMin" error={err("priceMin")} hint="一覧の「〇〇円〜」表示と料金絞り込みに使用">
          <input id="priceMin" name="priceMin" type="number" min={0} step={500} defaultValue={shop.priceMin ?? ""} className={inputCls} {...inv("priceMin")} />
        </Field>
        <Field label="料金システム" name="priceText" error={err("priceText")} hint="「60分 15,000円〜 / 90分 21,000円〜」のように / 区切り">
          <input id="priceText" name="priceText" defaultValue={shop.priceText ?? ""} className={inputCls} />
        </Field>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-4">
        <h2 className="font-bold">営業時間</h2>
        <p className="text-[11px] text-muted-foreground">終了時刻が開始時刻以前の場合は「翌」として扱います（例：18:00〜5:00 → 翌5:00まで）。0:00〜0:00は24時間営業です。</p>
        <div className="grid gap-2">
          {[1, 2, 3, 4, 5, 6, 0].map((wd) => {
            const h = shop.hours.find((x) => x.weekday === wd);
            return (
              <div key={wd} className="flex flex-wrap items-center gap-2 text-sm">
                <span className={cn("w-6 font-bold", wd === 0 && "text-red-600", wd === 6 && "text-blue-600")}>{WEEKDAY_LABELS[wd]}</span>
                <input aria-label={`${WEEKDAY_LABELS[wd]}曜 開始`} type="time" name={`hours.${wd}.open`} defaultValue={h?.openTime ?? "10:00"} className="h-9 rounded-lg border bg-background px-2" />
                <span>〜</span>
                <input aria-label={`${WEEKDAY_LABELS[wd]}曜 終了`} type="time" name={`hours.${wd}.close`} defaultValue={h?.closeTime ?? "00:00"} className="h-9 rounded-lg border bg-background px-2" />
                <label className="ml-2 inline-flex items-center gap-1 text-xs">
                  <input type="checkbox" name={`hours.${wd}.closed`} defaultChecked={!h && shop.hours.length > 0} />
                  定休日
                </label>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-4">
        <h2 className="font-bold">特徴タグ</h2>
        <div className="flex flex-wrap gap-2">
          {options.tags.map((t) => (
            <label key={t.id} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm has-checked:border-primary has-checked:bg-accent">
              <input type="checkbox" name="tagIds" value={t.id} defaultChecked={shop.tagIds.includes(t.id)} className="accent-primary" />
              {t.name}
            </label>
          ))}
        </div>
      </section>

      {shop.images && shop.images.length > 0 && (
        <section className="space-y-3 rounded-xl border bg-card p-4">
          <h2 className="font-bold">写真</h2>
          <div className="flex gap-2 overflow-x-auto">
            {shop.images.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={img.id} src={img.url} alt="" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">写真のアップロード・並び替えは Phase 2（本番版）で対応します。</p>
        </section>
      )}

      <section className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-3">
        <h2 className="font-bold sm:col-span-3">掲載設定</h2>
        <Field label="掲載プラン" name="plan">
          <select id="plan" name="plan" defaultValue={shop.plan} className={inputCls}>
            <option value="free">無料</option>
            <option value="standard">スタンダード（おすすめ表示）</option>
            <option value="premium">プレミアム（PICKUP枠）</option>
          </select>
        </Field>
        <Field label="公開状態" name="status">
          <select id="status" name="status" defaultValue={shop.status} className={inputCls}>
            <option value="draft">下書き（非公開）</option>
            <option value="published">公開</option>
            <option value="suspended">掲載停止</option>
          </select>
        </Field>
        <Field label="届出確認書番号" name="licenseNo" error={err("licenseNo")}>
          <input id="licenseNo" name="licenseNo" defaultValue={shop.licenseNo ?? ""} className={inputCls} />
        </Field>
      </section>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur">
        <Link href="/admin/shops" className="text-sm text-muted-foreground hover:underline">
          ← 一覧へ戻る
        </Link>
        {shop.id && shop.status === "published" && (
          <Link href={`/shop/${shop.slug}`} target="_blank" className="text-sm text-primary hover:underline">
            公開ページを見る ↗
          </Link>
        )}
        <Button type="submit" disabled={pending} className="ml-auto h-10 px-6">
          {pending ? "保存中…" : shop.id ? "保存する" : "登録する"}
        </Button>
      </div>
    </form>
  );
}
