import { Bot, GrammyError, HttpError, type BotError } from "grammy";

import type { Db } from "~/server/db/types";
import { markBotBlocked } from "~/server/services/customers";
import type { BotContext, BotLinks } from "./context";
import type { BotDeps } from "./deps";
import { loadPerson } from "./handlers/person";
import { handleStart } from "./handlers/start";
import { handleContact } from "./handlers/phone";
import { handleOtherMessage, handleText } from "./handlers/message";
import { handleMyChatMember } from "./handlers/member";
import { handleChatId } from "./handlers/staff";
import { createStaffNotifier } from "./notify-staff";

export interface CreateBotOptions {
  token: string;
  db: Db;
  staffChatId?: string;
  links: BotLinks;
}

/** Update types the bot needs (used by setWebhook and long polling). */
export const ALLOWED_UPDATES = ["message", "callback_query", "my_chat_member"] as const;

/** Build a fully wired bot. Pure factory: no env, no globals — see `index.ts` for the singleton. */
export function createBot({ token, db, staffChatId, links }: CreateBotOptions): Bot<BotContext> {
  const bot = new Bot<BotContext>(token);
  const deps: BotDeps = { db, links, staff: createStaffNotifier(bot.api, staffChatId) };

  // One failing update must never stop the bot. A 403 in a private chat = the user blocked us.
  // Long polling (current setup) reports errors to `bot.catch`. The error boundary makes the same
  // handler apply in webhook mode too (where grammY would otherwise rethrow → Telegram redelivers
  // the update → duplicate replies), so switching modes later needs no change here.
  const onError = async ({ ctx, error }: BotError<BotContext>) => {
    if (error instanceof GrammyError && error.error_code === 403 && ctx.chat?.type === "private" && ctx.from) {
      await markBotBlocked(db, ctx.from.id).catch((e: unknown) =>
        console.error("[bot] markBotBlocked failed:", e),
      );
      return;
    }
    const kind = error instanceof GrammyError ? "Telegram API" : error instanceof HttpError ? "network" : "handler";
    console.error(`[bot] ${kind} error in update ${ctx.update.update_id}:`, error);
  };
  bot.catch(onError);
  const root = bot.errorBoundary(onError);

  // ── Groups (staff group): only /chatid; everything else is ignored ──────────
  root.chatType(["group", "supergroup"]).command("chatid", handleChatId);

  // ── Private chats ──────────────────────────────────────────────────────────
  const pm = root.chatType("private");
  pm.on("my_chat_member", handleMyChatMember(deps));

  const messages = pm.on("message");
  messages.use(loadPerson(deps));
  messages.command("start", handleStart(deps));
  messages.on(":contact", handleContact(deps));
  messages.on(":text", handleText(deps));
  messages.on("message", handleOtherMessage(deps));

  return bot;
}
