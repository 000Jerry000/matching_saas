import "./src/db/env";
import { defineConfig } from "drizzle-kit";

// `npm run db:generate` only diffs the schema → SQL files in ./drizzle (no DB needed).
// Migrations are applied by `npm run db:migrate` (src/db/migrate.ts), which works
// against both Neon/Postgres (DATABASE_URL) and the local PGlite database.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  ...(process.env.DATABASE_URL ? { dbCredentials: { url: process.env.DATABASE_URL } } : {}),
});
