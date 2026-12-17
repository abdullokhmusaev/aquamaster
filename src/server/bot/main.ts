/**
 * BOT process — Telegram long polling (decision A5, revised 2026-12-16).
 *
 *   dev:  pnpm bot:dev                               (DEV bot token from .env)
 *   prod: node --env-file=.env bot/index.mjs         (from the bundle, see docs/deploy.md)
 *
 * Polling needs no public HTTPS endpoint. Only ONE process may poll a given token: a second one
 * (e.g. your laptop with the production token) makes Telegram answer 409 Conflict.
 */
import { closeDb } from "~/server/db";
import { ALLOWED_UPDATES, getBot } from "./index";
import { syncBotProfile } from "./profile";

const bot = getBot();

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`[bot] ${signal} — stopping…`);
  await bot.stop();
  await closeDb();
  process.exit(0);
}
process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

await syncBotProfile(bot.api).catch((err: unknown) => console.error("[bot] profile sync failed (continuing):", err));

// bot.start() also removes a webhook if one was set earlier.
await bot.start({
  allowed_updates: [...ALLOWED_UPDATES],
  onStart: (me) => console.log(`[bot] @${me.username} polling (NODE_ENV=${process.env.NODE_ENV ?? "development"})`),
});
