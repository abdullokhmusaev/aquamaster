// Env-bound links for the website. All t.me URLs are built by `telegram-links.ts`.
import { env } from "~/env";
import { parseContactPhones } from "./contact-phones";
import { formatPhone } from "./phone";
import { buildWebsitePayload } from "./start-payload";
import { buildBotDeepLink, buildBotLink } from "./telegram-links";

export const siteUrl = env.NEXT_PUBLIC_SITE_URL;
export const channelUrl = env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL;
export const instagramUrl = env.NEXT_PUBLIC_INSTAGRAM_URL;
/** Staff phones from NEXT_PUBLIC_CONTACT_PHONES (may be empty). */
export const PHONES = parseContactPhones(env.NEXT_PUBLIC_CONTACT_PHONES);
export const botUrl = buildBotLink(env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME);

/** `t.me/<bot>?start=<payload>` */
export function botDeepLink(payload: string): string {
  return buildBotDeepLink(env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME, payload);
}

/** Website CTA: `t.me/<bot>?start=w_<page>_<cta>` */
export function ctaLink(page: string, cta: string): string {
  return botDeepLink(buildWebsitePayload(page, cta));
}

export function telHref(e164: string): string {
  return `tel:${e164}`;
}

export { formatPhone };
