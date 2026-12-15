import { z } from "zod";

/**
 * Telegram deep-link `start` payloads: 1–64 chars of [A-Za-z0-9_-].
 *
 * Scheme (docs/specs/01-architecture.md → "Deep-link payloads"):
 * - `w_<page>_<cta>` — website, e.g. `w_home_hero`, `w_svc-aquarium-cleaning_bottom`
 * - `tgch_<tag>`     — Telegram channel, e.g. `tgch_pin`
 * - `ig_<tag>`       — Instagram, e.g. `ig_bio`
 * - `qr_<tag>`       — printed QR codes / flyers
 *
 * Never put personal data in a payload.
 */
export const startPayloadSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
export type StartPayload = z.infer<typeof startPayloadSchema>;

/** Fallback payload for the `/book` redirect when `src` is missing or invalid. */
export const DEFAULT_BOOK_PAYLOAD = "w_book";

/**
 * Parse the payload of a `/start <payload>` message (or a `?src=` query param).
 * Returns null for a missing, empty or invalid payload — callers store null and may log it.
 */
export function parseStartPayload(raw: string | null | undefined): StartPayload | null {
  if (raw == null) return null;
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const parsed = startPayloadSchema.safeParse(trimmed);
  return parsed.success ? parsed.data : null;
}

/** Lower-cases and replaces anything outside [a-z0-9-] with "-" (used for page/cta segments). */
function toSegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Build a website payload `w_<page>_<cta>`, e.g. `buildWebsitePayload("svc-aquarium-cleaning", "hero")`.
 * Throws if the result would be invalid (a programming error, caught at build time).
 */
export function buildWebsitePayload(page: string, cta: string): StartPayload {
  const payload = `w_${toSegment(page)}_${toSegment(cta)}`;
  return startPayloadSchema.parse(payload);
}
