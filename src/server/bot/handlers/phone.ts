import type { Filter } from "grammy";

import { normalizeContactPhone, normalizeTypedUzPhone, type E164 } from "~/lib/phone";
import { savePhone, type PhoneSource } from "~/server/services/customers";
import type { BotContext } from "../context";
import type { BotDeps } from "../deps";
import { phoneKeyboard, removeKeyboard } from "../keyboards";
import { formatPhoneNotification } from "../notify-staff";
import { staffTexts, t } from "../texts";

/** Save the phone, thank the user (removing the keyboard) and notify staff. */
export async function acceptPhone(
  deps: BotDeps,
  ctx: BotContext,
  phone: E164,
  source: PhoneSource,
  foreignContactName?: string,
): Promise<void> {
  if (!ctx.from) return;
  const locale = ctx.locale ?? "uz";
  const { outcome, person } = await savePhone(deps.db, ctx.from.id, phone, source, {
    note: foreignContactName ? staffTexts.foreignContact(foreignContactName) : undefined,
  });

  await ctx.reply(t(locale).thankYou, { reply_markup: removeKeyboard });
  await deps.staff.notify(
    formatPhoneNotification(
      person,
      {
        phone,
        source,
        foreignContactName,
        verifiedKept: outcome === "noted" ? (person.phone ?? undefined) : undefined,
      },
      new Date(),
    ),
    person,
  );
}

/** The user shared a contact card (normally their own via the 📱 button). */
export function handleContact(deps: BotDeps) {
  return async (ctx: Filter<BotContext, "message:contact">) => {
    const contact = ctx.message.contact;
    const isOwn = contact.user_id === ctx.from.id;

    if (isOwn) {
      const phone = normalizeContactPhone(contact.phone_number);
      if (phone) return acceptPhone(deps, ctx, phone, "telegram_contact");
    } else {
      // Someone else's card: treat as a typed number and flag it in notes (spec 02).
      const phone =
        normalizeTypedUzPhone(contact.phone_number) ?? normalizeContactPhone(contact.phone_number);
      const name = [contact.first_name, contact.last_name].filter(Boolean).join(" ");
      if (phone) return acceptPhone(deps, ctx, phone, "typed", name || "—");
    }

    const locale = ctx.locale ?? "uz";
    await ctx.reply(t(locale).invalidPhone, { reply_markup: phoneKeyboard(locale) });
  };
}
