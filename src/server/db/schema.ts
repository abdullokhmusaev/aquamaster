// Drizzle schema. https://orm.drizzle.team/docs/sql-schema-declaration
//
// Decision A4 (2026-12-15): two tables — `potential_client` and `client`. A person lives in exactly
// one of them; on conversion the row is moved (see `promoteToClient` in
// `src/server/services/customers.ts`). The stable identity of a person across both tables is their
// Telegram user id, so `start_event` (and future broadcast deliveries) key on `telegram_user_id`
// rather than on a table row id.
import { index, pgEnum, pgTableCreator } from "drizzle-orm/pg-core";

/**
 * All tables are prefixed with `aquamaster_` so the database can be shared with other projects.
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `aquamaster_${name}`);

/** Column builders passed to a table callback (`d` in `createTable("x", (d) => …)`). */
type PgColumnsBuilders = Parameters<Parameters<typeof createTable>[1]>[0];

export const phoneSource = pgEnum("aquamaster_phone_source", ["telegram_contact", "typed"]);

/** Columns shared by `potential_client` and `client` (Telegram profile, phone, marketing flags). */
const personColumns = (d: PgColumnsBuilders) => ({
  // Telegram user ids are 64-bit; mode "number" is safe (ids are ≤ 52 bits).
  username: d.varchar({ length: 64 }),
  firstName: d.varchar({ length: 128 }),
  lastName: d.varchar({ length: 128 }),
  languageCode: d.varchar({ length: 16 }),
  isPremium: d.boolean(),
  /** E.164, e.g. +998901234567 */
  phone: d.varchar({ length: 20 }),
  phoneSource: phoneSource(),
  phoneSharedAt: d.timestamp({ withTimezone: true }),
  /** Deep-link payload of the very first /start (e.g. w_home_hero, ig_bio). */
  firstStartPayload: d.varchar({ length: 64 }),
  lastStartPayload: d.varchar({ length: 64 }),
  lastStartAt: d.timestamp({ withTimezone: true }),
  /** For future broadcasts (opt-out button sets this to false). */
  marketingOptIn: d.boolean().notNull().default(true),
  /** Set when the user blocks the bot (my_chat_member "kicked" or a 403 on send). */
  botBlockedAt: d.timestamp({ withTimezone: true }),
  /** Free text; the owner can edit it in `pnpm db:studio`. The bot appends notes here too. */
  notes: d.text(),
  createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
});

/** People who pressed /start in the bot (and maybe left a phone) but haven't become clients. */
export const potentialClients = createTable(
  "potential_client",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    telegramUserId: d.bigint({ mode: "number" }).notNull().unique(),
    ...personColumns(d),
  }),
  (t) => [
    index("potential_client_phone_idx").on(t.phone),
    index("potential_client_username_idx").on(t.username),
  ],
);

/**
 * Real clients. A row is moved here from `potential_client` on conversion. `telegram_user_id` is
 * nullable so clients who never used the bot (e.g. came by phone) can be added by hand later.
 */
export const clients = createTable(
  "client",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    telegramUserId: d.bigint({ mode: "number" }).unique(),
    ...personColumns(d),
    /** When the person was promoted from potential to client. */
    becameClientAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
  }),
  (t) => [
    index("client_phone_idx").on(t.phone),
    index("client_username_idx").on(t.username),
  ],
);

/** Every /start press, with its deep-link payload (null for a plain /start). */
export const startEvents = createTable(
  "start_event",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    telegramUserId: d.bigint({ mode: "number" }).notNull(),
    payload: d.varchar({ length: 64 }),
    createdAt: d.timestamp({ withTimezone: true }).notNull().defaultNow(),
  }),
  (t) => [
    index("start_event_tg_user_idx").on(t.telegramUserId),
    index("start_event_payload_idx").on(t.payload),
  ],
);
