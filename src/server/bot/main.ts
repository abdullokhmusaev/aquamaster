/**
 * BOT process — Telegram bot with its own HTTP port (decision A5, revised 2026-12-20).
 *
 *   webhook mode (VPS):  TELEGRAM_WEBHOOK_URL + TELEGRAM_WEBHOOK_SECRET set.
 *     Telegram pushes each update to https://bot.aquamaster.uz/telegram/webhook → nginx →
 *     BOT_HOST:BOT_PORT. On start the process registers the webhook itself (setWebhook is
 *     idempotent), so there is no separate setup step.
 *   polling mode (laptop): TELEGRAM_WEBHOOK_URL empty. Long polling with the DEV bot token.
 *     Refuses to start if the token has a webhook set (= looks like production); --force overrides.
 *
 *   Both modes serve GET /health on BOT_HOST:BOT_PORT (default 127.0.0.1:4001).
 *
 *   dev:  pnpm bot:dev
 *   prod: node --env-file=.env bot/index.mjs         (from the bundle, see docs/deploy.md)
 */
import { closeDb, pingDb } from "~/server/db";
import { botEnv } from "~/server/env";
import { ALLOWED_UPDATES, getBot } from "./index";
import { syncBotProfile } from "./profile";
import { buildWebhookUrl, createBotServer, type BotMode } from "./server";

const env = botEnv();
const bot = getBot();
const mode: BotMode = env.TELEGRAM_WEBHOOK_URL ? "webhook" : "polling";

const server = createBotServer({ bot, mode, secret: env.TELEGRAM_WEBHOOK_SECRET, pingDb });
let stopping = false;
async function shutdown(signal: string, exitCode = 0) {
  if (stopping) return;
  stopping = true;
  console.log(`[bot] ${signal} — stopping…`);
  setTimeout(() => process.exit(1), 10_000).unref();
  // Webhook mode: keep the webhook registered. Telegram queues updates while we are down and
  // redelivers them after the restart.
  if (mode === "polling") await bot.stop();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await closeDb();
  process.exit(exitCode);
}
process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

await bot.init(); // getMe: fails fast on a bad token
await syncBotProfile(bot.api).catch((err: unknown) => console.error("[bot] profile sync failed (continuing):", err));

await new Promise<void>((resolve, reject) => {
  server.once("error", reject).listen(env.BOT_PORT, env.BOT_HOST, resolve);
});
console.log(`[bot] http on http://${env.BOT_HOST}:${env.BOT_PORT} (GET /health)`);

if (mode === "webhook" && env.TELEGRAM_WEBHOOK_URL) {
  const url = buildWebhookUrl(env.TELEGRAM_WEBHOOK_URL);
  await bot.api.setWebhook(url, {
    secret_token: env.TELEGRAM_WEBHOOK_SECRET,
    allowed_updates: [...ALLOWED_UPDATES],
    max_connections: 40,
  });
  const info = await bot.api.getWebhookInfo();
  console.log(
    `[bot] @${bot.botInfo.username} webhook → ${url} (pending ${info.pending_update_count}, NODE_ENV=${env.NODE_ENV})`,
  );
  if (info.last_error_message) {
    console.warn(`[bot] Telegram's last delivery error: ${info.last_error_message}`);
  }
} else {
  // bot.start() deletes any webhook. Don't steal production's webhook by accident.
  const info = await bot.api.getWebhookInfo();
  if (info.url && !process.argv.includes("--force")) {
    console.error(
      `[bot] @${bot.botInfo.username} has a webhook set (${info.url}) — this looks like the PRODUCTION bot.\n` +
        "      Use a separate dev bot token locally, or run with --force to switch it to polling.",
    );
    await shutdown("webhook guard", 1);
  }
  await bot.start({
    allowed_updates: [...ALLOWED_UPDATES],
    onStart: (me) => console.log(`[bot] @${me.username} polling (NODE_ENV=${env.NODE_ENV})`),
  });
}
