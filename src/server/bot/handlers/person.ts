import type { MiddlewareFn } from "grammy";

import { upsertCustomerFromTelegram } from "~/server/services/customers";
import type { BotContext } from "../context";
import type { BotDeps } from "../deps";
import { pickLocale } from "../texts";

/**
 * For every private message: create/refresh the person (profile fields are refreshed on every
 * interaction) and pick the reply language. Sets `ctx.person`, `ctx.isNewPerson`, `ctx.locale`.
 */
export function loadPerson({ db }: BotDeps): MiddlewareFn<BotContext> {
  return async (ctx, next) => {
    const from = ctx.from;
    if (!from || from.is_bot) return;
    const { person, isNew } = await upsertCustomerFromTelegram(db, {
      id: from.id,
      username: from.username,
      firstName: from.first_name,
      lastName: from.last_name,
      languageCode: from.language_code,
      isPremium: from.is_premium,
    });
    ctx.person = person;
    ctx.isNewPerson = isNew;
    ctx.locale = pickLocale(from.language_code);
    await next();
  };
}
