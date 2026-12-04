import { Breadcrumbs } from "./breadcrumbs";

export function ProsePage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Breadcrumbs items={[{ name: title }]} />
      <h1 className="text-xl font-bold">{title}</h1>
      <div className="space-y-4 text-sm leading-relaxed [&_h2]:mt-6 [&_h2]:border-l-4 [&_h2]:border-primary [&_h2]:pl-2 [&_h2]:font-bold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
        {children}
      </div>
    </div>
  );
}

export function TemplateNotice() {
  return (
    <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
      ※ デモ用のひな形です。公開前に、運営者情報および法令（風営法・個人情報保護法等）に沿った正式な内容へ差し替えてください。
    </p>
  );
}
