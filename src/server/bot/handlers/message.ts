import type { Filter } from "grammy";

import { looksLikePhoneAttempt, normalizeTypedUzPhone } from "~/lib/phone";
import type { BotContext } from "../context";
import type { BotDeps } from "../deps";
import { phoneKeyboard, removeKeyboard } from "../keyboards";
import { LATER_BUTTON_LABELS, t } from "../texts";
import { acceptPhone } from "./phone";

/**
 * Albums arrive as several messages sharing a `media_group_id`; acknowledge only the first one we
 * see. Best effort (in-memory, per instance) — a duplicate ack on another instance is harmless.
 */
const ackedMediaGroups = new Set<string>();
function shouldAck(mediaGroupId: string | undefined): boolean {
  if (!mediaGroupId) return true;
  if (ackedMediaGroups.has(mediaGroupId)) return false;
  ackedMediaGroups.add(mediaGroupId);
  if (ackedMediaGroups.size > 500) ackedMediaGroups.clear();
  return true;
}

/** Decision B6: acknowledge and forward any other message to the staff group. */
export function handleOtherMessage(deps: BotDeps) {
  return async (ctx: Filter<BotContext, "message">) => {
    const { person } = ctx;
    if (!person) return;
    if (shouldAck(ctx.message.media_group_id)) {
      await ctx.reply(t(ctx.locale ?? "uz").ack);
    }
    await deps.staff.forward(person, ctx.chat.id, ctx.message.message_id);
  };
}

/** Free text: "Later" button, a typed phone number, or a normal message. */
export function handleText(deps: BotDeps) {
  const other = handleOtherMessage(deps);
  return async (ctx: Filter<BotContext, "message:text">) => {
    const locale = ctx.locale ?? "uz";
    const text = ctx.message.text.trim();

    if (LATER_BUTTON_LABELS.has(text)) {
      await ctx.reply(t(locale).later, { reply_markup: removeKeyboard });
      return;
    }

    if (!text.startsWith("/") && looksLikePhoneAttempt(text)) {
      const phone = normalizeTypedUzPhone(text);
      if (phone) return acceptPhone(deps, ctx, phone, "typed");
      await ctx.reply(t(locale).invalidPhone, { reply_markup: phoneKeyboard(locale) });
      return;
    }

    return other(ctx);
  };
}
