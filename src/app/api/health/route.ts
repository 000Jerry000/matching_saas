import { count } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { prefectures, shops } from "@/db/schema";

/** Liveness + DB connectivity check. Always runs at request time. */
export async function GET() {
  await connection();
  try {
    const [[pref], [shop]] = await Promise.all([
      db.select({ n: count() }).from(prefectures),
      db.select({ n: count() }).from(shops),
    ]);
    return Response.json({
      ok: true,
      db: process.env.LOCAL_DB ? "local" : "postgres",
      prefectures: pref.n,
      shops: shop.n,
    });
  } catch (err) {
    console.error("health check failed", err);
    return Response.json({ ok: false }, { status: 503 });
  }
}
