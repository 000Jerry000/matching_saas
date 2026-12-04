import { createHash } from "node:crypto";
import { and, eq, gte } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { clickEvents, shops } from "@/db/schema";
import { authSecret } from "@/lib/secret";

const Body = z.object({
  shopId: z.number().int().positive(),
  type: z.enum(["tel", "web", "map"]),
  page: z.string().max(300).optional(),
});

const DEDUPE_MS = 10 * 60 * 1000;

/**
 * Records a 送客 click (tel / web / map). Visitors are identified only by a salted hash of
 * IP + User-Agent + JST date, so the raw IP is never stored and ids rotate daily.
 * Repeated taps by the same visitor on the same button within 10 minutes count once.
 */
export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(JSON.parse(await req.text()));
  } catch {
    return new Response(null, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawler|spider|slurp|headless/i.test(ua)) return new Response(null, { status: 204 });

  const jstDay = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
  const uaHash = createHash("sha256").update(`${authSecret()}|${jstDay}|${ip}|${ua}`).digest("hex").slice(0, 32);

  const [shop] = await db.select({ id: shops.id }).from(shops).where(and(eq(shops.id, body.shopId), eq(shops.status, "published")));
  if (!shop) return new Response(null, { status: 404 });

  const [recent] = await db
    .select({ id: clickEvents.id })
    .from(clickEvents)
    .where(
      and(
        eq(clickEvents.shopId, body.shopId),
        eq(clickEvents.type, body.type),
        eq(clickEvents.uaHash, uaHash),
        gte(clickEvents.createdAt, new Date(Date.now() - DEDUPE_MS)),
      ),
    )
    .limit(1);

  if (!recent) {
    await db.insert(clickEvents).values({ shopId: body.shopId, type: body.type, page: body.page?.slice(0, 300), uaHash });
  }
  return new Response(null, { status: 204 });
}
