import type { Filter } from "grammy";

import { markBotBlocked, markBotUnblocked } from "~/server/services/customers";
import type { BotContext } from "../context";
import type { BotDeps } from "../deps";

/** Private-chat `my_chat_member`: the user blocked ("kicked") or unblocked ("member") the bot. */
export function handleMyChatMember({ db }: BotDeps) {
  return async (ctx: Filter<BotContext, "my_chat_member">) => {
    const update = ctx.myChatMember;
    const userId = update.from.id;
    if (update.new_chat_member.status === "kicked") {
      await markBotBlocked(db, userId);
    } else if (update.new_chat_member.status === "member" && update.old_chat_member.status === "kicked") {
      await markBotUnblocked(db, userId);
    }
  };
}
