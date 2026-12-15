/**
 * Smoke-test the customer services against the database in DATABASE_URL.
 * Everything runs inside a transaction that is always rolled back — no data is left behind.
 *
 *   pnpm db:smoke
 */
import { db } from "~/server/db";

import { runCustomerSmoke } from "./lib/smoke-customers";

class Rollback extends Error {}

try {
  await db.transaction(async (tx) => {
    await runCustomerSmoke(tx);
    throw new Rollback();
  });
} catch (err) {
  if (!(err instanceof Rollback)) {
    console.error("✗ smoke test failed:", err);
    process.exit(1);
  }
}
console.log("All customer services OK (rolled back).");
process.exit(0);
