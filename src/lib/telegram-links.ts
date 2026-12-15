// The ONLY place that builds t.me links (CLAUDE.md). Pure functions — callers pass usernames from
// `env` — so this module is safe for the browser, the bot and unit tests alike.
import { DEFAULT_BOOK_PAYLOAD, parseStartPayload } from "./start-payload";

const TG_USERNAME_RE = /^[A-Za-z0-9_]{4,32}$/;

function assertUsername(username: string): string {
  const clean = username.replace(/^@/, "");
  if (!TG_USERNAME_RE.test(clean)) throw new Error(`Invalid Telegram username: ${username}`);
  return clean;
}

/**
 * Bot deep link `https://t.me/<bot>?start=<payload>`. An invalid payload falls back to `w_book`
 * so a CTA never produces a broken link.
 */
export function buildBotDeepLink(botUsername: string, payload: string): string {
  const bot = assertUsername(botUsername);
  const start = parseStartPayload(payload) ?? DEFAULT_BOOK_PAYLOAD;
  return `https://t.me/${bot}?start=${start}`;
}

/** Plain bot link without a payload, e.g. for display. */
export function buildBotLink(botUsername: string): string {
  return `https://t.me/${assertUsername(botUsername)}`;
}

/** Link to a Telegram user's chat (staff "💬 Yozish" button). Null when the username is unusable. */
export function buildTelegramUserLink(username: string | null | undefined): string | null {
  if (!username) return null;
  const clean = username.replace(/^@/, "");
  return TG_USERNAME_RE.test(clean) ? `https://t.me/${clean}` : null;
}

/** Channel handle from a channel URL, e.g. "https://t.me/AquaMaster_01" → "AquaMaster_01". */
export function channelHandleFromUrl(channelUrl: string): string | null {
  const m = /^https:\/\/t\.me\/([A-Za-z0-9_]{4,32})\/?$/.exec(channelUrl);
  return m?.[1] ?? null;
}

/** Telegram post embed id "AquaMaster_01/123" for `data-telegram-post`. */
export function buildTelegramPostId(channelHandle: string, postId: number): string {
  return `${assertUsername(channelHandle)}/${postId}`;
}
