import "./env";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { openDb } from "./client";

async function main() {
  const { db, close } = openDb();
  console.log(`Applying migrations${process.env.LOCAL_DB ? " (local database)" : ""}…`);
  await migrate(db, { migrationsFolder: "./drizzle" });
  await close();
  console.log("Migrations applied.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
