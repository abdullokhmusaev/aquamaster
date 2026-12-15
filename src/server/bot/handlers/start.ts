import type { CommandContext } from "grammy";

import { parseStartPayload } from "~/lib/start-payload";
import { findPersonByTelegramId, recordStart } from "~/server/services/customers";
import type { BotContext } from "../context";
import type { BotDeps } from "../deps";
import { phoneKeyboard, welcomeKeyboard } from "../keyboards";
import { formatStartNotification } from "../notify-staff";
import { t } from "../texts";

/**
 * /start [payload]: record the start, send the welcome template, ask for the phone (unless we
 * already have it), notify staff (decision B4: every /start).
 */
export function handleStart(deps: BotDeps) {
  return async (ctx: CommandContext<BotContext>) => {
    const { person, isNewPerson = false, locale = "uz" } = ctx;
    if (!person || !ctx.from) return;

    const raw = ctx.match;
    const payload = parseStartPayload(raw);
    if (raw && !payload) console.warn(`[bot] invalid start payload ignored: ${JSON.stringify(raw)}`);

    await recordStart(deps.db, ctx.from.id, payload, { isNew: isNewPerson });

    const tx = t(locale);
    await ctx.reply(tx.welcome, {
      reply_markup: welcomeKeyboard(locale, deps.links),
      link_preview_options: { is_disabled: true },
    });
    if (!person.phone) {
      await ctx.reply(tx.phonePrompt, { reply_markup: phoneKeyboard(locale) });
    }

    const fresh = (await findPersonByTelegramId(deps.db, ctx.from.id)) ?? person;
    await deps.staff.notify(formatStartNotification(fresh, payload, isNewPerson, new Date()), fresh);
  };
}
