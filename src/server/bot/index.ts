// Bot singleton bound to env + the shared db connection. Must not import React/Next UI code.
import type { Bot } from "grammy";

import { db } from "~/server/db";
import { botEnv } from "~/server/env";
import type { BotContext } from "./context";
import { createBot } from "./create-bot";

export { ALLOWED_UPDATES } from "./create-bot";

let instance: Bot<BotContext> | undefined;

/** The app's bot (created on first use). Throws a readable error if the bot env is invalid. */
export function getBot(): Bot<BotContext> {
  if (instance) return instance;
  const env = botEnv();
  if (!env.TELEGRAM_STAFF_CHAT_ID) {
    console.warn("[bot] TELEGRAM_STAFF_CHAT_ID is not set — staff notifications are disabled");
  }
  instance = createBot({
    token: env.TELEGRAM_BOT_TOKEN,
    db,
    staffChatId: env.TELEGRAM_STAFF_CHAT_ID,
    links: {
      siteUrl: env.NEXT_PUBLIC_SITE_URL,
      channelUrl: env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL ?? "https://t.me/AquaMaster_01",
      instagramUrl: env.NEXT_PUBLIC_INSTAGRAM_URL,
    },
  });
  return instance;
}
