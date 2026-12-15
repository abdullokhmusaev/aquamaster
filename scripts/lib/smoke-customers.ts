import assert from "node:assert/strict";

import { eq } from "drizzle-orm";

import { startEvents } from "~/server/db/schema";
import type { DbOrTx } from "~/server/db/types";
import {
  findPersonByTelegramId,
  markBotBlocked,
  markBotUnblocked,
  promoteToClient,
  recordStart,
  savePhone,
  upsertCustomerFromTelegram,
} from "~/server/services/customers";

/** A Telegram id far outside the real range of user ids in practice, used only by this smoke test. */
const TEST_TG_ID = 4_999_999_999_001;

/** Exercises every customer service. Run inside a transaction that the caller rolls back. */
export async function runCustomerSmoke(db: DbOrTx, log: (msg: string) => void = console.log) {
  const from = { id: TEST_TG_ID, firstName: "Smoke", username: "smoke_test", languageCode: "uz" };

  const first = await upsertCustomerFromTelegram(db, from);
  assert.equal(first.isNew, true);
  assert.equal(first.person.kind, "potential");
  await recordStart(db, TEST_TG_ID, "w_home_hero", { isNew: first.isNew });
  log("✓ new person upserted as potential + start recorded");

  const again = await upsertCustomerFromTelegram(db, { ...from, firstName: "Smoke2" });
  assert.equal(again.isNew, false);
  assert.equal(again.person.firstName, "Smoke2");
  await recordStart(db, TEST_TG_ID, null, { isNew: again.isNew });
  let p = await findPersonByTelegramId(db, TEST_TG_ID);
  assert.equal(p?.firstStartPayload, "w_home_hero");
  assert.equal(p?.lastStartPayload, null);
  const events = await db.select().from(startEvents).where(eq(startEvents.telegramUserId, TEST_TG_ID));
  assert.equal(events.length, 2);
  log("✓ repeat /start is idempotent, profile refreshed, first payload kept");

  assert.equal((await savePhone(db, TEST_TG_ID, "+998901234567", "typed")).outcome, "saved");
  assert.equal((await savePhone(db, TEST_TG_ID, "+998901234567", "telegram_contact")).outcome, "saved");
  assert.equal((await savePhone(db, TEST_TG_ID, "+998901234567", "telegram_contact")).outcome, "unchanged");
  const noted = await savePhone(db, TEST_TG_ID, "+998911112233", "typed");
  assert.equal(noted.outcome, "noted");
  assert.equal(noted.person.phone, "+998901234567");
  assert.equal(noted.person.phoneSource, "telegram_contact");
  assert.match(noted.person.notes ?? "", /typed phone \+998911112233/);
  log("✓ phone saved; verified phone never overwritten by a typed one (typed → notes)");

  await markBotBlocked(db, TEST_TG_ID);
  p = await findPersonByTelegramId(db, TEST_TG_ID);
  assert.ok(p?.botBlockedAt);
  await markBotUnblocked(db, TEST_TG_ID);
  p = await findPersonByTelegramId(db, TEST_TG_ID);
  assert.equal(p?.botBlockedAt, null);
  log("✓ block / unblock tracked");

  const client = await promoteToClient(db, TEST_TG_ID);
  assert.equal(client.phone, "+998901234567");
  p = await findPersonByTelegramId(db, TEST_TG_ID);
  assert.equal(p?.kind, "client");
  const afterPromote = await upsertCustomerFromTelegram(db, from);
  assert.equal(afterPromote.isNew, false);
  assert.equal(afterPromote.person.kind, "client");
  await recordStart(db, TEST_TG_ID, "ig_bio", { isNew: false });
  p = await findPersonByTelegramId(db, TEST_TG_ID);
  assert.equal(p?.lastStartPayload, "ig_bio");
  log("✓ promoted to client; /start afterwards keeps them a client");
}
