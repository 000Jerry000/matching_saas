import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { AREAS, PREFECTURES } from "@/lib/geo";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const PREF_SLUGS = new Set(PREFECTURES.map((p) => p.slug));
const AREA_KEYS = new Set(AREAS.map((a) => `${a.prefSlug}/${a.slug}`));
/** First path segments owned by other routes (everything else at /:x or /:x/:y is /[pref] or /[pref]/[area]). */
const RESERVED = new Set(["about", "terms", "privacy", "for-shops", "search", "ranking", "new", "coupons", "shop", "admin", "api", "robots.txt", "sitemap.xml", "demo", "_next", "favicon.ico", "icon.svg", "apple-icon.png"]);

/**
 * With partial prerendering, the first request for an unknown /[pref] or /[pref]/[area] would get
 * the generic App Shell with HTTP 200 (a soft 404). Slugs are fixed master data, so reject early.
 */
function isUnknownGeoPath(pathname: string): boolean {
  const m = pathname.match(/^\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (!m || RESERVED.has(m[1])) return false;
  if (!PREF_SLUGS.has(m[1])) return true;
  return m[2] !== undefined && !AREA_KEYS.has(`${m[1]}/${m[2]}`);
}

/**
 * 1. Demo protection: when DEMO_BASIC_AUTH="user:password" is set, the whole site asks for
 *    HTTP Basic auth (share the credentials with the client only). /api/health stays open
 *    for uptime checks; /api/track is covered too, since only authenticated pages call it.
 * 2. Admin: optimistic redirect to /admin/login without a valid session cookie.
 *    (Pages and server actions re-check against the database; this is only a fast path.)
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const demo = process.env.DEMO_BASIC_AUTH;
  if (demo && pathname !== "/api/health" && !basicAuthOk(req.headers.get("authorization"), demo)) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Demo", charset="UTF-8"', "X-Robots-Tag": "noindex" },
    });
  }

  if (isUnknownGeoPath(pathname)) {
    return new NextResponse(NOT_FOUND_HTML, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" },
    });
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = `?next=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }
  }

  const res = NextResponse.next();
  if (process.env.NEXT_PUBLIC_INDEXABLE !== "true" || pathname.startsWith("/admin")) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

// Self-contained (a proxy rewrite cannot carry a 404 status to an app route).
const NOT_FOUND_HTML = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ページが見つかりません</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;text-align:center;color:#171717">
<main><p style="font-size:48px;font-weight:700;color:#e11d48;margin:0">404</p><h1 style="font-size:18px">ページが見つかりません</h1>
<p style="font-size:14px;color:#737373">お探しのページは移動または削除された可能性があります。</p>
<a href="/" style="display:inline-block;margin-top:8px;padding:8px 20px;border-radius:8px;background:#e11d48;color:#fff;text-decoration:none;font-weight:700;font-size:14px">トップへ戻る</a></main></body></html>`;

function basicAuthOk(header: string | null, expected: string): boolean {
  if (!header?.startsWith("Basic ")) return false;
  const given = Buffer.from(Buffer.from(header.slice(6), "base64").toString("utf8"));
  const want = Buffer.from(expected);
  return given.length === want.length && timingSafeEqual(given, want);
}

export const config = {
  // Skip Next internals and static files (but still protect pages and API routes).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|demo/).*)"],
};
