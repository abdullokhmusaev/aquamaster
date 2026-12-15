import type { CommandContext } from "grammy";

import type { BotContext } from "../context";
import { staffTexts } from "../texts";

/** /chatid in a group — replies with the chat id (used once to fill TELEGRAM_STAFF_CHAT_ID). */
export async function handleChatId(ctx: CommandContext<BotContext>) {
  await ctx.reply(staffTexts.chatId(ctx.chat.id));
}
