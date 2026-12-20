// Env for the server-side processes: api, bot, migrations (never imported by the website).
// Each process validates only the group it uses, lazily, with a readable error.
import { z, type ZodTypeAny } from "zod";

import { contactPhonesSchema } from "~/lib/contact-phones";

/** `FOO=` counts as "not set". */
const optional = <T extends ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), schema.optional());

const nodeEnv = z.enum(["development", "test", "production"]).default("development");
const url = z.string().url().transform((v) => v.replace(/\/+$/, ""));

const schemas = {
  db: z.object({
    NODE_ENV: nodeEnv,
    DATABASE_URL: z.string().url(),
  }),
  bot: z
    .object({
      NODE_ENV: nodeEnv,
      /** Dev bot token locally, production bot token on the VPS. */
      TELEGRAM_BOT_TOKEN: z.string().regex(/^\d+:[A-Za-z0-9_-]{30,}$/, "invalid bot token"),
      /**
       * Public HTTPS base URL that reaches this process (e.g. https://bot.aquamaster.uz).
       * Set → webhook mode: Telegram POSTs every update to <url>/telegram/webhook.
       * Empty → long polling (local dev). Decision A5, revised 2026-12-20.
       */
      TELEGRAM_WEBHOOK_URL: optional(url.refine((v) => v.startsWith("https://"), "must start with https://")),
      /** Secret Telegram echoes in X-Telegram-Bot-Api-Secret-Token. Required in webhook mode. */
      TELEGRAM_WEBHOOK_SECRET: optional(
        z.string().regex(/^[A-Za-z0-9_-]{32,256}$/, "32–256 chars of A-Z a-z 0-9 _ - (openssl rand -hex 32)"),
      ),
      /** The bot's own HTTP server: GET /health always, POST /telegram/webhook in webhook mode. */
      BOT_HOST: z.string().default("127.0.0.1"),
      BOT_PORT: z.coerce.number().int().min(1).max(65535).default(4001),
      /** Staff group id (negative). Optional: notifications are skipped (with a warning) until set. */
      TELEGRAM_STAFF_CHAT_ID: optional(z.string().regex(/^-?\d+$/, "numeric chat id, e.g. -1001234567890")),
      // Links under the welcome message (same values the website is built with).
      NEXT_PUBLIC_SITE_URL: optional(url),
      NEXT_PUBLIC_TELEGRAM_CHANNEL_URL: optional(url),
      NEXT_PUBLIC_INSTAGRAM_URL: optional(url),
      NEXT_PUBLIC_CONTACT_PHONES: contactPhonesSchema,
    })
    .refine((e) => !e.TELEGRAM_WEBHOOK_URL || e.TELEGRAM_WEBHOOK_SECRET, {
      path: ["TELEGRAM_WEBHOOK_SECRET"],
      message: "required when TELEGRAM_WEBHOOK_URL is set",
    }),
  api: z.object({
    NODE_ENV: nodeEnv,
    API_HOST: z.string().default("127.0.0.1"),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    /** Browser origins allowed to call the API (CORS), comma-separated. Defaults to the site URL. */
    API_CORS_ORIGINS: optional(z.string()),
    NEXT_PUBLIC_SITE_URL: optional(url),
  }),
};

type Group = keyof typeof schemas;
const cache = new Map<Group, unknown>();

function load<G extends Group>(group: G): z.infer<(typeof schemas)[G]> {
  if (!cache.has(group)) {
    const parsed = schemas[group].safeParse(process.env);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
      throw new Error(`Invalid ${group} environment variables (see .env.example):\n${issues}`);
    }
    cache.set(group, parsed.data);
  }
  return cache.get(group) as z.infer<(typeof schemas)[G]>;
}

export const dbEnv = () => load("db");
export const botEnv = () => load("bot");
export const apiEnv = () => load("api");
