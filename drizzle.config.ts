import { type Config } from "drizzle-kit";

import { dbEnv } from "~/server/env";

export default {
  schema: "./src/server/db/schema.ts",
  dialect: "postgresql",
  casing: "snake_case",
  dbCredentials: { url: dbEnv().DATABASE_URL },
  tablesFilter: ["aquamaster_*"],
} satisfies Config;
