// WEB process env (Next.js). Validated at `next build` via next.config.js.
// Server-side processes (api, bot, migrations) use `src/server/env.ts` instead, so the website
// needs no database or bot secrets at all.
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },

  /** Inlined into the browser bundle at BUILD time (rebuild after changing them). */
  client: {
    /** Public origin without trailing slash, e.g. https://aquamaster.uz */
    NEXT_PUBLIC_SITE_URL: z
      .string()
      .url()
      .transform((v) => v.replace(/\/+$/, "")),
    /** Bot username without "@" (5–32 chars, A-Z a-z 0-9 _). */
    NEXT_PUBLIC_TELEGRAM_BOT_USERNAME: z.string().regex(/^[A-Za-z0-9_]{5,32}$/),
    NEXT_PUBLIC_TELEGRAM_CHANNEL_URL: z.string().url().default("https://t.me/AquaMaster_01"),
    NEXT_PUBLIC_INSTAGRAM_URL: z.string().url().optional(),
    /** Staff phones: `Name:+998901234567,Name2:+998...` (append more any time; rebuild the site). Parsed/validated in src/lib/site-links.ts. */
    NEXT_PUBLIC_CONTACT_PHONES: z.string().optional(),
    /**
     * Where the optimized video clips + posters are served from (nginx folder, see docs/deploy.md →
     * "Media"). Same-origin path or absolute URL, no trailing slash. Dev: http://localhost:4100
     * (`pnpm media:serve`).
     */
    NEXT_PUBLIC_MEDIA_BASE_URL: z
      .string()
      .regex(/^(https?:\/\/|\/)/, "must start with / or http(s)://")
      .default("/media/clips")
      .transform((v) => v.replace(/\/+$/, "")),
    NEXT_PUBLIC_GA_ID: z.string().optional(),
    NEXT_PUBLIC_YANDEX_METRICA_ID: z.string().regex(/^\d+$/).optional(),
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().optional(),
    NEXT_PUBLIC_YANDEX_VERIFICATION: z.string().optional(),
  },

  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TELEGRAM_BOT_USERNAME: process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME,
    NEXT_PUBLIC_TELEGRAM_CHANNEL_URL: process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL,
    NEXT_PUBLIC_INSTAGRAM_URL: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
    NEXT_PUBLIC_CONTACT_PHONES: process.env.NEXT_PUBLIC_CONTACT_PHONES,
    NEXT_PUBLIC_MEDIA_BASE_URL: process.env.NEXT_PUBLIC_MEDIA_BASE_URL,
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
    NEXT_PUBLIC_YANDEX_METRICA_ID: process.env.NEXT_PUBLIC_YANDEX_METRICA_ID,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    NEXT_PUBLIC_YANDEX_VERIFICATION: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
