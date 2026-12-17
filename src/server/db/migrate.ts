/**
 * Apply SQL migrations (the `drizzle/` folder) without drizzle-kit — used on the VPS:
 *
 *   node --env-file=.env migrate/index.mjs          (migrations in migrate/drizzle/)
 *
 * In development `pnpm db:migrate` (drizzle-kit) does the same.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import { dbEnv } from "~/server/env";

const folder = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "drizzle");
const conn = postgres(dbEnv().DATABASE_URL, { max: 1 });

try {
  await migrate(drizzle(conn), { migrationsFolder: folder });
  console.log(`[migrate] up to date (${folder})`);
} catch (err) {
  console.error("[migrate] failed:", err);
  process.exitCode = 1;
} finally {
  await conn.end();
}
