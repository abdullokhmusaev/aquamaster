import { eq, sql, type SQL } from "drizzle-orm";

import type { E164 } from "~/lib/phone";
import type { StartPayload } from "~/lib/start-payload";
import type { DbOrTx } from "~/server/db/types";
import { clients, potentialClients, startEvents } from "~/server/db/schema";

/**
 * Customer business logic (decision A4: two tables, `potential_client` + `client`).
 *
 * Invariant: a Telegram user id lives in at most one of the two tables. Every function looks the
 * person up in `client` first, then in `potential_client`. Functions are idempotent so a redelivered
 * Telegram update is harmless. They know nothing about grammY — callers map Telegram objects to
 * plain inputs.
 */

/** Telegram user profile, mapped from `ctx.from` by the bot. */
export interface TgUser {
  id: number;
  username?: string;
  firstName: string;
  lastName?: string;
  languageCode?: string;
  isPremium?: boolean;
}

export type PhoneSource = "telegram_contact" | "typed";
export type PotentialClient = typeof potentialClients.$inferSelect;
export type Client = typeof clients.$inferSelect;

/** A person from either table, tagged with where they live. */
export type Person =
  | ({ kind: "potential" } & PotentialClient)
  | ({ kind: "client" } & Client);

/** Table holding the person: `client` or `potential_client` (same person columns). */
function tableOf(person: Person) {
  return person.kind === "client" ? clients : potentialClients;
}

function profileFields(from: TgUser) {
  return {
    username: from.username ?? null,
    firstName: from.firstName,
    lastName: from.lastName ?? null,
    languageCode: from.languageCode ?? null,
    isPremium: from.isPremium ?? null,
  };
}

/** SQL expression appending a line to `notes` (keeps existing text). */
function appendNote(table: typeof clients | typeof potentialClients, line: string) {
  return sql`coalesce(${table.notes} || E'\\n', '') || ${line}`;
}

/** Find a person by Telegram id in `client`, then `potential_client`. */
export async function findPersonByTelegramId(
  db: DbOrTx,
  telegramUserId: number,
): Promise<Person | null> {
  const [client] = await db
    .select()
    .from(clients)
    .where(eq(clients.telegramUserId, telegramUserId))
    .limit(1);
  if (client) return { kind: "client", ...client };

  const [potential] = await db
    .select()
    .from(potentialClients)
    .where(eq(potentialClients.telegramUserId, telegramUserId))
    .limit(1);
  return potential ? { kind: "potential", ...potential } : null;
}

/**
 * Create the person on first contact (as a potential client) or refresh their Telegram profile.
 * Existing clients stay in `client`. Also clears `bot_blocked_at` — they're talking to the bot.
 */
export async function upsertCustomerFromTelegram(
  db: DbOrTx,
  from: TgUser,
): Promise<{ person: Person; isNew: boolean }> {
  const profile = { ...profileFields(from), botBlockedAt: null };

  const existingClient = await db
    .update(clients)
    .set(profile)
    .where(eq(clients.telegramUserId, from.id))
    .returning();
  if (existingClient[0]) return { person: { kind: "client", ...existingClient[0] }, isNew: false };

  // `xmax = 0` is true only for a freshly inserted row (not for the ON CONFLICT update path).
  const [row] = await db
    .insert(potentialClients)
    .values({ telegramUserId: from.id, ...profile })
    .onConflictDoUpdate({ target: potentialClients.telegramUserId, set: profile })
    .returning({ id: potentialClients.id, isNew: sql<boolean>`(xmax = 0)` });
  if (!row) throw new Error(`upsert of potential client ${from.id} returned no row`);

  const person = await findPersonByTelegramId(db, from.id);
  if (!person) throw new Error(`potential client ${from.id} vanished after upsert`);
  return { person, isNew: row.isNew };
}

/**
 * Record a /start press and update first/last payload on the person.
 * `isNew` (from `upsertCustomerFromTelegram`) decides whether this is the first start.
 */
export async function recordStart(
  db: DbOrTx,
  telegramUserId: number,
  payload: StartPayload | null,
  opts: { isNew: boolean },
): Promise<void> {
  const now = new Date();
  await db.insert(startEvents).values({ telegramUserId, payload, createdAt: now });

  const person = await findPersonByTelegramId(db, telegramUserId);
  if (!person) return;
  const table = tableOf(person);
  await db
    .update(table)
    .set({
      lastStartPayload: payload,
      lastStartAt: now,
      ...(opts.isNew ? { firstStartPayload: payload } : {}),
    })
    .where(eq(table.telegramUserId, telegramUserId));
}

export type SavePhoneOutcome =
  /** Phone stored (new or changed). */
  | "saved"
  /** Same phone and source already stored. */
  | "unchanged"
  /** A Telegram-verified phone exists and a different typed one came in: kept verified, typed → notes. */
  | "noted";

/**
 * Save a phone number. Never overwrites a verified (`telegram_contact`) phone with a different
 * typed one: the verified one stays and the typed one is appended to `notes`.
 * `note` (optional) is appended to `notes` as well, e.g. "shared someone else's contact card".
 */
export async function savePhone(
  db: DbOrTx,
  telegramUserId: number,
  phone: E164,
  source: PhoneSource,
  opts: { note?: string } = {},
): Promise<{ outcome: SavePhoneOutcome; person: Person }> {
  const person = await findPersonByTelegramId(db, telegramUserId);
  if (!person) throw new Error(`savePhone: unknown telegram user ${telegramUserId}`);
  const table = tableOf(person);
  const now = new Date();

  const verifiedDiffers =
    person.phoneSource === "telegram_contact" && source === "typed" && person.phone !== phone;
  const alreadyStored =
    person.phone === phone &&
    (person.phoneSource === source || person.phoneSource === "telegram_contact");

  const notes: string[] = [];
  let outcome: SavePhoneOutcome;
  let set: {
    phone?: string;
    phoneSource?: PhoneSource;
    phoneSharedAt?: Date;
    notes?: SQL;
  } = {};
  if (verifiedDiffers) {
    outcome = "noted";
    notes.push(`typed phone ${phone}`);
  } else if (alreadyStored) {
    outcome = "unchanged";
  } else {
    outcome = "saved";
    set = { phone, phoneSource: source, phoneSharedAt: now };
  }
  if (opts.note) notes.push(opts.note);

  if (notes.length > 0) {
    const stamp = now.toISOString().slice(0, 16).replace("T", " ");
    set = { ...set, notes: appendNote(table, `[${stamp} UTC] ${notes.join(" — ")}`) };
  }
  if (Object.keys(set).length > 0) {
    await db.update(table).set(set).where(eq(table.telegramUserId, telegramUserId));
  }

  const updated = await findPersonByTelegramId(db, telegramUserId);
  return { outcome, person: updated ?? person };
}

/** The user blocked the bot (my_chat_member "kicked" or a 403 when sending). */
export async function markBotBlocked(db: DbOrTx, telegramUserId: number): Promise<void> {
  const now = new Date();
  await db.update(clients).set({ botBlockedAt: now }).where(eq(clients.telegramUserId, telegramUserId));
  await db
    .update(potentialClients)
    .set({ botBlockedAt: now })
    .where(eq(potentialClients.telegramUserId, telegramUserId));
}

/** The user unblocked the bot (my_chat_member "member" after "kicked"). */
export async function markBotUnblocked(db: DbOrTx, telegramUserId: number): Promise<void> {
  await db.update(clients).set({ botBlockedAt: null }).where(eq(clients.telegramUserId, telegramUserId));
  await db
    .update(potentialClients)
    .set({ botBlockedAt: null })
    .where(eq(potentialClients.telegramUserId, telegramUserId));
}

/**
 * Move a person from `potential_client` to `client` (decision A4), in one transaction.
 * Start events are keyed by Telegram id, so their history is unaffected.
 * Returns the client row; a no-op if they're already a client.
 */
export async function promoteToClient(db: DbOrTx, telegramUserId: number): Promise<Client> {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(clients)
      .where(eq(clients.telegramUserId, telegramUserId))
      .limit(1);
    if (existing) return existing;

    const [potential] = await tx
      .delete(potentialClients)
      .where(eq(potentialClients.telegramUserId, telegramUserId))
      .returning();
    if (!potential) throw new Error(`promoteToClient: no potential client ${telegramUserId}`);

    const { id: _oldId, updatedAt: _updatedAt, ...rest } = potential;
    const [client] = await tx.insert(clients).values({ ...rest, becameClientAt: new Date() }).returning();
    if (!client) throw new Error(`promoteToClient: insert returned no row for ${telegramUserId}`);
    return client;
  });
}
