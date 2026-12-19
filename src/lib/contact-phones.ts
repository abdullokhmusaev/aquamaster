// Contact phones come from one env var so staff can be added/changed without touching code:
//   NEXT_PUBLIC_CONTACT_PHONES="Ismoil:+998935858687,Izzatilla:+998998857983"
// Entries are `Name:+E164`, separated by "," or ";". Pure (no env imports) — shared by web and bot.
import { z } from "zod";

export interface ContactPhone {
  /** Person answering this number. */
  name: string;
  /** E.164, e.g. +998901234567 */
  e164: string;
}

const ENTRY = /^(.+?)\s*:\s*(\+\d{9,15})$/;

/** Throws on a malformed entry; empty/undefined → no phones. */
export function parseContactPhones(raw: string | undefined): ContactPhone[] {
  if (!raw?.trim()) return [];
  return raw
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = ENTRY.exec(part);
      if (!m) throw new Error(`invalid phone entry "${part}" — expected Name:+998901234567`);
      return { name: m[1]!, e164: m[2]! };
    });
}

/** Zod schema: raw env string → ContactPhone[] (with a readable error). */
export const contactPhonesSchema = z
  .string()
  .optional()
  .transform((raw, ctx) => {
    try {
      return parseContactPhones(raw);
    } catch (e) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: e instanceof Error ? e.message : "invalid" });
      return z.NEVER;
    }
  });
