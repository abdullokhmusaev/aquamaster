// Type-only helpers so services can accept `db` or a transaction without importing the live
// connection (`import type` is erased at runtime).
import type { db } from "~/server/db";

export type Db = typeof db;
/** A transaction handle, as passed to `db.transaction(async (tx) => …)`. */
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type DbOrTx = Db | Tx;
