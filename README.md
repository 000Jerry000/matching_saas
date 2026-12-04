# matching_saas — 全国店舗検索・マッチングサイト（デモ版 / Phase 1）

A portal that lists shops across Japan by prefecture (都道府県) and area (エリア) and sends users on to each shop by phone, website or map. This is the **client demo**: all shop data is fictional (example.com URLs, `xx-0000-xxxx` phone numbers, abstract placeholder images).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · Drizzle ORM · Postgres (Neon on Vercel, embedded PGlite locally) · Leaflet + OpenStreetMap

## What the demo includes

| Area | Features |
|---|---|
| Public site | Top page (keyword search, region → prefecture picker, popular areas, PICKUP and new shops, ranking); prefecture and area lists; shop page; search; ranking (national and by region); new shops; coupons; plans page for shops; terms and privacy (templates) |
| Finding shops | List or map view, sorting (recommended, popular, new, price), filter sheet (open now, coupon, area, genre, price, tags), keyword search that matches hiragana or katakana |
| Sending users to shops | Sticky 電話 / 公式サイト / 地図 bar on mobile, sidebar on desktop; every tap is recorded (`/api/track`) |
| "Open now" | Calculated in the browser in JST, including shifts past midnight and weekly holidays, so cached pages stay static |
| Paid placement | `premium` = PICKUP slot and top of lists; `standard` = おすすめ badge and ranked above free shops |
| Compliance basics | 18+ age gate (cookie, no flash for returning visitors), 18歳未満閲覧禁止 notice, 届出確認書 number on every shop |
| SEO (ready for launch) | Pages generated at build time and refreshed on a schedule, `sitemap.xml`, breadcrumbs and `LocalBusiness` JSON-LD, canonical URLs, real 404s for unknown prefecture and area URLs |
| Admin (`/admin`) | Login; dashboard (stat tiles, daily clicks chart, top 10 shops by clicks); shop list (search, filters, pagination, one-click publish/unpublish); create and edit shops (validation, hours editor, tags, plan, status). Saves appear on the public site immediately. |
| Demo protection | Optional site-wide password (`DEMO_BASIC_AUTH`), `noindex` everywhere, `robots.txt` blocks all crawlers until launch |

## Local development

Requirements: Node.js 20+ and npm. No Docker or Postgres install is needed.

```bash
npm install
npm run db:migrate          # create tables
npm run db:seed             # 47 prefectures, 31 areas, 150 fictional shops, 60 days of clicks, admin user
npm run dev                 # http://localhost:3000
```

Admin login: **http://localhost:3000/admin**, user `admin@example.com`, password `demo-admin-2026`. Override these with `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding.

### How the local database works

If `DATABASE_URL` is not set, every npm script that needs a database runs through `scripts/with-local-db.mjs`. That script starts an embedded Postgres server (PGlite) on `127.0.0.1:54329`, stores its data in `./.data/pglite`, passes `DATABASE_URL` to the command, and shuts the server down cleanly when the command exits. If a local database is already running (for example from `npm run dev`), other scripts reuse it.

- Stop servers with **Ctrl+C**, not `kill -9`. A forced kill can leave the data directory unreadable.
- To start again from scratch at any time: `npm run db:reset-local`.
- To use a real Postgres instead, set `DATABASE_URL` in `.env.local`. The scripts then run unchanged.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js, with the local database when `DATABASE_URL` is unset |
| `npm test` | Unit tests (opening hours, Japanese search, session tokens, admin form validation) |
| `npm run lint` / `typecheck` | ESLint / `tsc --noEmit` |
| `npm run db:generate` | Diff `src/db/schema.ts` → new SQL migration in `./drizzle` (commit it) |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Seed demo data. `-- --reset` wipes first; `-- --if-empty` skips when shops exist |
| `npm run db:reset-local` | Delete `./.data/pglite` and re-migrate and re-seed |
| `npm run db:studio` | Drizzle Studio |

## Architecture notes

- **Caching.** Public pages read data through `'use cache'` functions in `src/lib/queries.ts`, tagged `shops` with an hourly lifetime. Admin saves call `updateTag('shops')`, so changes appear immediately. With about 900 shops, one cached list of shop summaries backs every listing page; filtering happens in memory and on the client.
- **Dynamic routes.** `params` and data are only awaited inside `<Suspense>`. Awaiting them in the page body made background regeneration fail with a 500 after a cache invalidation, which the end-to-end tests caught. Unknown prefecture and area slugs get a real 404 from `src/proxy.ts`, which checks them against the fixed list in `src/lib/geo.ts`. An unknown shop slug streams the 404 page on its first request (status 200, `noindex`) and returns 404 after that.
- **Click tracking** (`/api/track`). Each tap is validated with zod. The visitor is identified only by a salted hash of IP, User-Agent and JST date (rotates daily; the raw IP is never stored). Repeat taps by the same visitor within 10 minutes count once, and known bots are ignored.
- **Admin auth.** An HMAC-signed, httpOnly session cookie. `proxy.ts` redirects early for speed; every page and server action re-checks the user and role against the database.

```
src/
  app/(public)/        top, [pref], [pref]/[area], shop/[slug], search, ranking, new, coupons, static pages
  app/admin/           login, (panel)/ dashboard + shops CRUD, actions.ts (server actions)
  app/api/             health, track
  components/shop/     ShopBrowser (filters/sort/map), cards, CTA, map, open badge
  components/site/     header, menu, footer, age gate, breadcrumbs, JSON-LD
  components/admin/    clicks chart, stat tile, shop form
  db/                  schema, client (node-postgres), migrate, seed
  lib/                 queries (cached), hours (JST), search, geo master data, session, admin/*
  proxy.ts             demo password, 404 for unknown geo URLs, admin redirect, X-Robots-Tag
scripts/with-local-db.mjs  local embedded Postgres for npm scripts
```

## Deploying to Vercel

1. Push this repository to GitHub, then **Import** it in Vercel (framework: Next.js). The demo runs on the free **Hobby** plan; see the notes below.
2. **Storage → Marketplace → Neon → connect to the project.** This sets `DATABASE_URL` (pooled) for each environment.
3. In **Settings → Environment Variables**, add:
   - `AUTH_SECRET`: 32+ random characters (`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the demo admin account (used by the first seed)
   - `DEMO_BASIC_AUTH`: for example `client:<password>`, to put the whole demo behind a password
4. Deploy. `vercel.json` runs `db:migrate → db:seed --if-empty → next build`. The first deploy seeds the demo data; later deploys keep existing data. Functions run in `iad1` (Washington, D.C.), next to the Neon database in `us-east-1`; pages themselves are served from Vercel's global CDN.
5. Check `https://<deployment>/api/health`. It should return `{"ok":true,"db":"postgres","prefectures":47,"shops":150}`.
6. Send the client the URL plus the `DEMO_BASIC_AUTH` credentials, and the admin login if they should try the admin panel.

### Hobby (free) plan notes

| Topic | On Hobby |
|---|---|
| Demo password | Vercel's own Password Protection needs Pro. Use `DEMO_BASIC_AUTH` instead (built into `src/proxy.ts`); it works on every plan. |
| Region | One function region is allowed. Keep it next to the database: Neon `us-east-1` → `"regions": ["iad1"]`. (If you move the database to Tokyo later, switch to `hnd1`.) |
| Database | Neon's free plan is enough for the demo. A Neon free database pauses when idle, so the first request after a quiet period takes a little longer. |
| Usage | Free monthly limits (100 GB transfer, 1M function calls, 5K image optimizations) are far above what a client demo uses. Demo images are SVGs and skip optimization. |
| Terms | Hobby is for personal, non-commercial use. Check Vercel's Terms on whether a paid client project counts. Plan to move production to a Pro team, ideally owned and paid for by the client. |
| Content | Vercel's Acceptable Use Policy bars obscene or sexually exploitative content and "objectionable purposes" for non-Enterprise plans. The demo (fictional, neutral data) is fine; confirm hosting for the real content before launch. |

**At public launch:** remove `DEMO_BASIC_AUTH`, set `NEXT_PUBLIC_INDEXABLE=true` and `NEXT_PUBLIC_SITE_URL=https://<domain>`, add the domain, submit `sitemap.xml` to Search Console, and replace the terms and privacy templates.

## Known limitations of the demo (planned for Phase 2)

- No photo upload (new shops get placeholder images), no CSV import, no address geocoding (enter latitude and longitude by hand).
- No shop-owner accounts, no inquiry form, no monthly per-shop reports. There is a single admin role.
- Map tiles come from OpenStreetMap's public servers. Switch to a commercial tile provider or the Google Maps API before production traffic.
- The admin login has no rate limiting or 2FA yet.
- Confirm Vercel's and Neon's acceptable-use policies against the final content before launch.
