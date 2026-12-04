"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.error && <p className="rounded-lg bg-destructive/10 p-2.5 text-sm text-destructive">{state.error}</p>}
      <div className="space-y-1">
        <label htmlFor="email" className="text-xs font-bold">
          メールアドレス
        </label>
        {/* React resets the form after the action; defaultValue brings the email back (password stays cleared). */}
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className="h-10 w-full rounded-lg border bg-background px-3" />
      </div>
      <div className="space-y-1">
        <label htmlFor="password" className="text-xs font-bold">
          パスワード
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="h-10 w-full rounded-lg border bg-background px-3" />
      </div>
      <Button type="submit" disabled={pending} className="h-10 w-full">
        {pending ? "ログイン中…" : "ログイン"}
      </Button>
    </form>
  );
}
