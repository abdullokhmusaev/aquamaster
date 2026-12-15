import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

/** Telegram bot usernames: 5–32 chars, letters/digits/underscore, no leading "@". */
const botUsername = z
  .string()
  .regex(/^[A-Za-z0-9_]{5,32}$/, "Bot username without '@' (5–32 chars, A-Z a-z 0-9 _)");

export const env = createEnv({
  /**
   * Server-side environment variables. Never exposed to the browser.
   */
  server: {
    DATABASE_URL: z.string().url(),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    /**
     * Bot token from @BotFather. Use a separate DEV bot locally; the production token lives only
     * in the hosting provider's env. Optional so the website can build without bot credentials;
     * the bot code fails loudly if it is used without a token.
     */
    TELEGRAM_BOT_TOKEN: z
      .string()
      .regex(/^\d+:[A-Za-z0-9_-]{30,}$/, "Looks like an invalid bot token")
      .optional(),
    /** Secret sent by Telegram in `X-Telegram-Bot-Api-Secret-Token`. 32–256 chars, [A-Za-z0-9_-]. */
    TELEGRAM_WEBHOOK_SECRET: z
      .string()
      .regex(/^[A-Za-z0-9_-]{32,256}$/, "32–256 chars of A-Z a-z 0-9 _ -")
      .optional(),
    /** Staff group chat id (negative, e.g. -1001234567890). Get it with /chatid in the group. */
    TELEGRAM_STAFF_CHAT_ID: z
      .string()
      .regex(/^-?\d+$/, "Numeric chat id, e.g. -1001234567890")
      .optional(),
  },

  /**
   * Client-side variables (inlined into the browser bundle at build time). Prefix: NEXT_PUBLIC_.
   */
  client: {
    /** Public origin without trailing slash, e.g. https://aquamaster.uz */
    NEXT_PUBLIC_SITE_URL: z
      .string()
      .url()
      .transform((v) => v.replace(/\/+$/, "")),
    NEXT_PUBLIC_TELEGRAM_BOT_USERNAME: botUsername,
    NEXT_PUBLIC_TELEGRAM_CHANNEL_URL: z.string().url().default("https://t.me/AquaMaster_01"),
    NEXT_PUBLIC_INSTAGRAM_URL: z.string().url().optional(),
    // M5 (analytics / search-console verification) — all optional.
    NEXT_PUBLIC_GA_ID: z.string().optional(),
    NEXT_PUBLIC_YANDEX_METRICA_ID: z.string().regex(/^\d+$/).optional(),
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().optional(),
    NEXT_PUBLIC_YANDEX_VERIFICATION: z.string().optional(),
  },

  /**
   * Destructured manually: `process.env` can't be destructured in edge runtimes or on the client.
   */
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TELEGRAM_WEBHOOK_SECRET: process.env.TELEGRAM_WEBHOOK_SECRET,
    TELEGRAM_STAFF_CHAT_ID: process.env.TELEGRAM_STAFF_CHAT_ID,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TELEGRAM_BOT_USERNAME: process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME,
    NEXT_PUBLIC_TELEGRAM_CHANNEL_URL: process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL,
    NEXT_PUBLIC_INSTAGRAM_URL: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
    NEXT_PUBLIC_YANDEX_METRICA_ID: process.env.NEXT_PUBLIC_YANDEX_METRICA_ID,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    NEXT_PUBLIC_YANDEX_VERIFICATION: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
  },
  /** Run `build` or `dev` with `SKIP_ENV_VALIDATION=1` to skip validation (e.g. Docker builds). */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /** Empty strings are treated as undefined, so `FOO=` counts as "not set". */
  emptyStringAsUndefined: true,
});
