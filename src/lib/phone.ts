import { z } from "zod";

/** E.164: "+" followed by 7–15 digits, first digit non-zero. */
export const e164Schema = z.string().regex(/^\+[1-9]\d{6,14}$/, "Phone must be E.164, e.g. +998901234567");
export type E164 = z.infer<typeof e164Schema>;

const UZ_COUNTRY_CODE = "998";
const UZ_NATIONAL_LENGTH = 9;

/**
 * Normalize a phone number from a Telegram `request_contact` share. Telegram verifies these, but
 * `phone_number` may come with or without a leading "+". Any country is accepted.
 */
export function normalizeContactPhone(raw: string): E164 | null {
  const digits = raw.replace(/\D/g, "");
  const candidate = `+${digits}`;
  return e164Schema.safeParse(candidate).success ? candidate : null;
}

/**
 * Should a free-text message be treated as an attempt to type a phone number?
 * True when it has ≥ 7 digits and ≤ 3 other characters, not counting whitespace and phone
 * punctuation (`+ - ( ) .`). So "+998 (90) 123-45-67" counts, "call me 901234567" doesn't.
 */
export function looksLikePhoneAttempt(text: string): boolean {
  const digitCount = (text.match(/\d/g) ?? []).length;
  const otherCount = (text.match(/[^\d\s+\-().]/g) ?? []).length;
  return digitCount >= 7 && otherCount <= 3;
}

/**
 * Normalize a typed Uzbek phone number. Spaces, dashes, dots and parentheses are stripped, then accepts:
 * `+998XXXXXXXXX`, `998XXXXXXXXX`, or 9 local digits `XXXXXXXXX` (→ +998 prefix).
 * Operator codes are intentionally not hard-coded. Returns null for anything else.
 */
export function normalizeTypedUzPhone(text: string): E164 | null {
  const compact = text.trim().replace(/[\s\-().]/g, "");
  let national: string | undefined;

  const withPlus = /^\+998(\d{9})$/.exec(compact);
  const withCode = /^998(\d{9})$/.exec(compact);
  const local = /^(\d{9})$/.exec(compact);

  if (withPlus) national = withPlus[1];
  else if (withCode) national = withCode[1];
  else if (local) national = local[1];

  if (national?.length !== UZ_NATIONAL_LENGTH) return null;
  return `+${UZ_COUNTRY_CODE}${national}`;
}

/** Human-readable format: "+998 90 123 45 67" for Uzbek numbers, unchanged otherwise. */
export function formatPhone(e164: string): string {
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(e164);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : e164;
}
