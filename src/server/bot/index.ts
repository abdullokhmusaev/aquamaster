// Bot singleton bound to env + the shared db connection. Must not import React/Next UI code.
import type { Bot } from "grammy";

import { env } from "~/env";
import { db } from "~/server/db";
import type { BotContext } from "./context";
import { createBot } from "./create-bot";

export { ALLOWED_UPDATES } from "./create-bot";

let instance: Bot<BotContext> | undefined;

/** True when the env has what the bot needs to run. */
export function isBotConfigured(): boolean {
  return Boolean(env.TELEGRAM_BOT_TOKEN);
}

/** The app's bot (created on first use). Throws a clear error if TELEGRAM_BOT_TOKEN is missing. */
export function getBot(): Bot<BotContext> {
  if (instance) return instance;
  if (!env.TELEGRAM_BOT_TOKEN) {
    throw new Error("TELEGRAM_BOT_TOKEN is not set (see .env.example)");
  }
  if (!env.TELEGRAM_STAFF_CHAT_ID) {
    console.warn("[bot] TELEGRAM_STAFF_CHAT_ID is not set — staff notifications are disabled");
  }
  instance = createBot({
    token: env.TELEGRAM_BOT_TOKEN,
    db,
    staffChatId: env.TELEGRAM_STAFF_CHAT_ID,
    links: {
      siteUrl: env.NEXT_PUBLIC_SITE_URL,
      channelUrl: env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL,
      instagramUrl: env.NEXT_PUBLIC_INSTAGRAM_URL,
    },
  });
  return instance;
}
