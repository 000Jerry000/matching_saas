"use client";

import { AGE_COOKIE } from "@/lib/age-gate";
import { siteConfig } from "@/lib/site";

/**
 * 18+ confirmation overlay (年齢認証). Server-rendered on every public page and hidden by CSS
 * (html.age-ok) once confirmed, so cached pages stay static. Content remains in the HTML for crawlers.
 */
export function AgeGate() {
  const confirm = () => {
    document.cookie = `${AGE_COOKIE}=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
    document.documentElement.classList.add("age-ok");
  };
  return (
    <div
      className="age-gate fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="w-full max-w-sm space-y-5 rounded-2xl bg-background p-6 text-center shadow-2xl">
        <p className="text-sm font-bold text-primary">{siteConfig.name}</p>
        <h2 id="age-gate-title" className="text-lg font-bold">
          年齢確認
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          当サイトは18歳未満の方の閲覧を固くお断りしております。
          <br />
          あなたは18歳以上ですか？
        </p>
        <div className="grid gap-2">
          <button
            type="button"
            onClick={confirm}
            className="h-11 rounded-lg bg-primary font-bold text-primary-foreground hover:bg-primary/90"
          >
            はい、18歳以上です（入場する）
          </button>
          <a href="https://www.google.co.jp/" className="flex h-11 items-center justify-center rounded-lg border text-sm text-muted-foreground hover:bg-muted">
            いいえ（退場する）
          </a>
        </div>
        <p className="text-[11px] text-muted-foreground">18歳未満（高校生を含む）の方はご利用いただけません。</p>
      </div>
    </div>
  );
}
