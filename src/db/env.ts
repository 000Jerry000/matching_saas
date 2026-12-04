// Load .env / .env.local exactly the way Next.js does, for CLI scripts (migrate, seed, drizzle-kit).
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
