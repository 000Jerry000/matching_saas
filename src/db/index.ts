import "server-only";
import { createDb, type Db } from "./client";

/**
 * Shared Drizzle instance for the Next.js app.
 * Cached on globalThis so dev-mode hot reloads don't open a new connection
 * (or a second PGlite instance on the same data dir) on every edit.
 */
const globalForDb = globalThis as unknown as { __db?: Db };

export const db: Db = globalForDb.__db ?? createDb();

if (process.env.NODE_ENV !== "production") globalForDb.__db = db;

export * as schema from "./schema";
