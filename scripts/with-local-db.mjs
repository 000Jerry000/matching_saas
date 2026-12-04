#!/usr/bin/env node
/**
 * Runs a command with a Postgres DATABASE_URL.
 *
 *   node scripts/with-local-db.mjs next dev
 *
 * - DATABASE_URL already set (env or .env*.local, e.g. Neon on Vercel) → runs the command as-is.
 * - Otherwise (local development) → starts an embedded PGlite Postgres server on
 *   127.0.0.1:${LOCAL_DB_PORT:-54329} backed by ./.data/pglite (or reuses one that is already
 *   running), runs the command with DATABASE_URL pointing at it, then shuts the server down
 *   cleanly. One server process owns the data directory, so `next dev`, `next build` workers,
 *   migrations and seeding can all connect at once, and Ctrl+C never leaves it half-written.
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import nextEnv from "@next/env";

const cmd = process.argv.slice(2);
if (cmd.length === 0) {
  console.error("usage: node scripts/with-local-db.mjs <command> [args...]");
  process.exit(2);
}

const cwd = process.cwd();
nextEnv.loadEnvConfig(cwd, cmd.includes("dev"), { info: () => {}, error: console.error });

const bin = (name) => path.join(cwd, "node_modules", ".bin", name);
// npm scripts put node_modules/.bin on PATH, so `next`, `tsx`, … resolve as usual.
const run = (args, env) => spawn(args[0], args.slice(1), { stdio: "inherit", env });

function exitWith(child, onExit = async () => {}) {
  const forward = (sig) => () => child.kill(sig);
  process.on("SIGINT", forward("SIGINT"));
  process.on("SIGTERM", forward("SIGTERM"));
  child.on("exit", async (code, signal) => {
    await onExit();
    process.exit(code ?? (signal ? 1 : 0));
  });
}

if (process.env.DATABASE_URL) {
  exitWith(run(cmd, process.env));
} else {
  if (process.env.VERCEL || process.env.CI) {
    console.error("DATABASE_URL is not set. On Vercel, add Neon (Storage → Marketplace) so DATABASE_URL is provided.");
    process.exit(1);
  }

  const port = Number(process.env.LOCAL_DB_PORT ?? 54329);
  const url = `postgres://postgres@127.0.0.1:${port}/postgres?sslmode=disable`;
  const isUp = () =>
    new Promise((resolve) => {
      const s = net.connect({ host: "127.0.0.1", port }, () => (s.end(), resolve(true)));
      s.on("error", () => resolve(false));
    });

  let server = null;
  if (await isUp()) {
    console.log(`[local-db] using the local database already running on :${port}`);
  } else {
    const dataDir = path.join(cwd, ".data", "pglite");
    mkdirSync(dataDir, { recursive: true });
    server = spawn(bin("pglite-server"), [`--db=${dataDir}`, `--port=${port}`, "--max-connections=50"], {
      stdio: ["ignore", "ignore", "inherit"],
    });
    server.on("exit", (code) => {
      if (code && code !== 0) console.error(`[local-db] database server exited with code ${code}`);
    });
    const started = Date.now();
    while (!(await isUp())) {
      if (server.exitCode !== null || Date.now() - started > 30_000) {
        console.error("[local-db] could not start the local database (is ./.data/pglite intact? try `npm run db:reset-local`)");
        process.exit(1);
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    console.log(`[local-db] local database started on :${port} (./.data/pglite)`);
  }

  exitWith(run(cmd, { ...process.env, DATABASE_URL: url, LOCAL_DB: "1" }), async () => {
    if (!server || server.exitCode !== null) return;
    // Graceful stop: pglite-server flushes and closes the data directory on SIGINT.
    await new Promise((resolve) => {
      const t = setTimeout(() => (server.kill("SIGKILL"), resolve()), 10_000);
      server.once("exit", () => (clearTimeout(t), resolve()));
      server.kill("SIGINT");
    });
  });
}
