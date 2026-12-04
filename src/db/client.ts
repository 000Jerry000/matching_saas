import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;

/**
 * Postgres via node-postgres everywhere: Neon on Vercel (use the pooled "-pooler" URL), and locally
 * the embedded PGlite server that scripts/with-local-db.mjs starts for npm run dev / build / db:*.
 */
export function openDb(): { db: Db; close: () => Promise<void> } {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Run through the npm scripts (npm run dev / build / db:*), which start the local database, or set DATABASE_URL.",
    );
  }
  const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000 });
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

export function createDb(): Db {
  return openDb().db;
}
