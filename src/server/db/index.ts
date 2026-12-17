import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { dbEnv } from "~/server/env";
import * as schema from "./schema";

const { DATABASE_URL, NODE_ENV } = dbEnv();

/** Reuse the connection across hot reloads in development. */
const globalForDb = globalThis as unknown as { conn: postgres.Sql | undefined };

const conn = globalForDb.conn ?? postgres(DATABASE_URL);
if (NODE_ENV !== "production") globalForDb.conn = conn;

export const db = drizzle(conn, { schema, casing: "snake_case" });

/** Close the pool (graceful shutdown of the api / bot processes). */
export async function closeDb(): Promise<void> {
  await conn.end({ timeout: 5 });
}

/** Cheap liveness check for /health. */
export async function pingDb(): Promise<boolean> {
  try {
    await conn`select 1`;
    return true;
  } catch {
    return false;
  }
}
