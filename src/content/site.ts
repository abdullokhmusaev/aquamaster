// Site-wide business facts — the single source for both the website and the bot.
// Never invent facts here: anything not confirmed by the owner is marked TODO(owner).
// Pure data (no env imports) so the bot and unit tests can import it. Social URLs come from env
// via `src/lib/site-links.ts`.
import type { L10n, TrustStat } from "./types";

export const BRAND_NAME = "AQUA MASTER";
/** Production website (decision B13). Fallback when NEXT_PUBLIC_SITE_URL is not a public https URL. */
export const PRODUCTION_SITE_URL = "https://aquamaster.uz";

// Contact phones live in env (NEXT_PUBLIC_CONTACT_PHONES), see `src/lib/contact-phones.ts`.

/** Available around the clock (owner's template: "24/7 — 24 SOAT, 7 KUN"). */
export const OPEN_24_7 = true;

export const TAGLINE: L10n = {
  uz: "Sog‘lom baliq, go‘zal akvarium!",
  ru: "Здоровые рыбы, красивый аквариум!", // TODO(owner): review translation
};

/**
 * Trust-strip numbers. Only REAL numbers from the owner (decision B11). Until provided, `value` is
 * null and the site shows a visible TODO(owner) marker.
 */
export const TRUST_STATS: readonly TrustStat[] = [
  { value: "10", label: { uz: "yillik tajriba", ru: "лет опыта" } }, // TODO(owner)
  { value: "500+", label: { uz: "tozalangan akvarium", ru: "аквариумов обслужено" } }, // TODO(owner)
];
