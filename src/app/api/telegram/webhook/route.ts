import { timingSafeEqual } from "node:crypto";

import { webhookCallback } from "grammy";

import { env } from "~/env";
import { getBot } from "~/server/bot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECRET_HEADER = "x-telegram-bot-api-secret-token";

let handle: ((req: Request) => Promise<Response>) | undefined;

function hasValidSecret(req: Request, secret: string): boolean {
  const given = Buffer.from(req.headers.get(SECRET_HEADER) ?? "");
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Telegram webhook.
 * - 503 when the bot isn't configured in this environment.
 * - 401 unless `X-Telegram-Bot-Api-Secret-Token` matches. Checked here, before grammY: its
 *   `webhookCallback` calls `bot.init()` (a Telegram `getMe` request) before its own secret check.
 */
export async function POST(req: Request): Promise<Response> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET) {
    return new Response("Bot is not configured", { status: 503 });
  }
  if (!hasValidSecret(req, env.TELEGRAM_WEBHOOK_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }
  handle ??= webhookCallback(getBot(), "std/http", {
    secretToken: env.TELEGRAM_WEBHOOK_SECRET,
  });
  return handle(req);
}
