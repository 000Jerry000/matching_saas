"use server";

import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { areas, shopHours, shopImages, shops, shopTags, users } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { closesNextDay, ShopInput, shopFormToObject } from "@/lib/admin/shop-schema";
import { verifyPassword } from "@/lib/password";
import { SHOPS_TAG } from "@/lib/queries";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export type LoginState = { error?: string; email?: string };

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "メールアドレスとパスワードを入力してください。", email };

  const [user] = await db.select().from(users).where(eq(users.email, email));
  // Verify even when the user is missing so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$AAAA");
  if (!user || !ok || user.role !== "admin") return { error: "メールアドレスまたはパスワードが正しくありません。", email };

  (await cookies()).set(SESSION_COOKIE, createSessionToken(user.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  const next = String(fd.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Shops
// ---------------------------------------------------------------------------

export type SaveShopState = { error?: string; fieldErrors?: Record<string, string>; saved?: boolean };

export async function saveShop(_prev: SaveShopState, fd: FormData): Promise<SaveShopState> {
  await requireAdmin();
  const id = Number(fd.get("id")) || null;

  const parsed = ShopInput.safeParse(shopFormToObject(fd));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "入力内容を確認してください。", fieldErrors };
  }
  const input = parsed.data;

  // Area must belong to the chosen prefecture.
  const [area] = await db
    .select({ id: areas.id })
    .from(areas)
    .where(and(eq(areas.id, input.areaId), eq(areas.prefectureId, input.prefectureId)));
  if (!area) return { error: "入力内容を確認してください。", fieldErrors: { areaId: "都道府県に属するエリアを選択してください" } };

  const [dup] = await db
    .select({ id: shops.id })
    .from(shops)
    .where(id ? and(eq(shops.slug, input.slug), ne(shops.id, id)) : eq(shops.slug, input.slug));
  if (dup) return { error: "入力内容を確認してください。", fieldErrors: { slug: "このURL名は既に使われています" } };

  const { tagIds, hours, ...columns } = input;
  let oldSlug: string | null = null;

  const shopId = await db.transaction(async (tx) => {
    let sid: number;
    if (id) {
      const [current] = await tx.select({ slug: shops.slug, publishedAt: shops.publishedAt }).from(shops).where(eq(shops.id, id));
      if (!current) throw new Error("shop not found");
      oldSlug = current.slug;
      await tx
        .update(shops)
        .set({
          ...columns,
          publishedAt: columns.status === "published" && !current.publishedAt ? new Date() : current.publishedAt,
        })
        .where(eq(shops.id, id));
      sid = id;
    } else {
      const [created] = await tx
        .insert(shops)
        .values({ ...columns, publishedAt: columns.status === "published" ? new Date() : null })
        .returning({ id: shops.id });
      sid = created.id;
      // Demo: new shops get placeholder images until the upload pipeline (Phase 2) exists.
      const n = (sid % 12) + 1;
      await tx.insert(shopImages).values(
        [n, (n % 12) + 1, ((n + 1) % 12) + 1].map((k, i) => ({
          shopId: sid,
          url: `/demo/shop-${String(k).padStart(2, "0")}.svg`,
          alt: `${columns.name} 店内イメージ${i + 1}`,
          isMain: i === 0,
          sort: i,
        })),
      );
    }

    await tx.delete(shopHours).where(eq(shopHours.shopId, sid));
    const open = hours.filter((h) => !h.closed);
    if (open.length)
      await tx.insert(shopHours).values(
        open.map((h) => ({
          shopId: sid,
          weekday: h.weekday,
          openTime: h.open,
          closeTime: h.close,
          closesNextDay: closesNextDay(h.open, h.close),
        })),
      );

    await tx.delete(shopTags).where(eq(shopTags.shopId, sid));
    const uniqueTags = [...new Set(tagIds)];
    if (uniqueTags.length) await tx.insert(shopTags).values(uniqueTags.map((tagId) => ({ shopId: sid, tagId })));
    return sid;
  });

  // Public pages read cached data tagged "shops": expire it so changes show immediately.
  updateTag(SHOPS_TAG);
  updateTag(`shop:${input.slug}`);
  if (oldSlug && oldSlug !== input.slug) updateTag(`shop:${oldSlug}`);

  if (!id) redirect(`/admin/shops/${shopId}?created=1`);
  return { saved: true };
}

export async function setShopStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  if (!id || !["draft", "published", "suspended"].includes(status)) return;

  const [current] = await db.select({ slug: shops.slug, publishedAt: shops.publishedAt }).from(shops).where(eq(shops.id, id));
  if (!current) return;
  await db
    .update(shops)
    .set({
      status: status as "draft" | "published" | "suspended",
      publishedAt: status === "published" && !current.publishedAt ? new Date() : current.publishedAt,
    })
    .where(eq(shops.id, id));
  updateTag(SHOPS_TAG);
  updateTag(`shop:${current.slug}`);
}
