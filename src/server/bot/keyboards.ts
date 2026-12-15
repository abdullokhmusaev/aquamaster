import { InlineKeyboard, Keyboard } from "grammy";

import type { BotLinks } from "./context";
import { t, type BotLocale } from "./texts";

/** Telegram rejects URL buttons pointing at localhost / non-https origins. */
export function isPublicHttpsUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(u.hostname);
  } catch {
    return false;
  }
}

/** URL buttons under the welcome message, 2 per row; a button is hidden if its URL isn't usable. */
export function welcomeKeyboard(locale: BotLocale, links: BotLinks): InlineKeyboard | undefined {
  const { buttons } = t(locale);
  const site = isPublicHttpsUrl(links.siteUrl) ? links.siteUrl : undefined;
  const candidates: [string, string | undefined][] = [
    [buttons.website, site && `${site}/${locale}?utm_source=telegram_bot`],
    [buttons.gallery, site && `${site}/${locale}/gallery?utm_source=telegram_bot`],
    [buttons.channel, isPublicHttpsUrl(links.channelUrl) ? links.channelUrl : undefined],
    [buttons.instagram, isPublicHttpsUrl(links.instagramUrl) ? links.instagramUrl : undefined],
  ];
  const usable = candidates.filter((c): c is [string, string] => Boolean(c[1]));
  if (usable.length === 0) return undefined;

  const kb = new InlineKeyboard();
  usable.forEach(([label, url], i) => {
    kb.url(label, url);
    if (i % 2 === 1) kb.row();
  });
  return kb;
}

/** Reply keyboard: [📱 send phone (request_contact)] [Later]. */
export function phoneKeyboard(locale: BotLocale): Keyboard {
  const tx = t(locale);
  return new Keyboard()
    .requestContact(tx.sendPhoneButton)
    .text(tx.laterButton)
    .resized()
    .oneTime()
    .placeholder(tx.phonePlaceholder);
}

export const removeKeyboard = { remove_keyboard: true } as const;

/** "💬 Yozish" button for staff notifications (only when the user has a username). */
export function staffWriteKeyboard(userLink: string | null, label: string): InlineKeyboard | undefined {
  return userLink ? new InlineKeyboard().url(label, userLink) : undefined;
}
