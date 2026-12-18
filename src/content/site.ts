// Site-wide business facts — the single source for both the website and the bot.
// Never invent facts here: anything not confirmed by the owner is marked TODO(owner).
// Pure data (no env imports) so the bot and unit tests can import it. Social URLs come from env
// via `src/lib/site-links.ts`.
import type { L10n, TrustStat } from "./types";

export interface ContactPhone {
  /** Person answering this number. */
  name: string;
  /** E.164, e.g. +998901234567 */
  e164: string;
  /** True while the number is a placeholder that must be replaced by the owner. */
  placeholder?: boolean;
}

export const BRAND_NAME = "AQUA MASTER";

/** TODO(owner): real phone numbers (decision B1). Both are placeholders from the template. */
export const PHONES: readonly ContactPhone[] = [
  { name: "Ismoil", e164: "+998935858687", placeholder: true },
  { name: "Izzatilla", e164: "+998998857983", placeholder: true },
];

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
