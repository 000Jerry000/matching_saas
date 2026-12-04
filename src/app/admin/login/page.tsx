import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { siteConfig } from "@/lib/site";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "ログイン" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdmin()) redirect("/admin");
  const next = (await searchParams).next;
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-5 rounded-2xl border bg-background p-6 shadow-sm">
        <div className="space-y-1 text-center">
          <p className="text-sm font-bold text-primary">{siteConfig.name}</p>
          <h1 className="text-lg font-bold">管理画面ログイン</h1>
        </div>
        <LoginForm next={typeof next === "string" ? next : "/admin"} />
      </div>
    </main>
  );
}
