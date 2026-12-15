/**
 * Run the bot locally with long polling — DEV BOT TOKEN ONLY.
 *
 *   pnpm bot:dev            # refuses if the bot has a webhook set (i.e. looks like production)
 *   pnpm bot:dev --force    # delete the webhook anyway (never do this with the production bot)
 *
 * `bot.start()` deletes the webhook, so pointing this at the production token would take the
 * production bot offline.
 */
import { env } from "~/env";
import { ALLOWED_UPDATES, getBot } from "~/server/bot";

if (env.NODE_ENV === "production") {
  console.error("✗ bot:dev must not run with NODE_ENV=production");
  process.exit(1);
}

const bot = getBot();
const info = await bot.api.getWebhookInfo();
if (info.url && !process.argv.includes("--force")) {
  console.error(
    `✗ This bot has a webhook set (${info.url}).\n` +
      "  It looks like the PRODUCTION bot. Use a separate dev bot token in .env.\n" +
      "  (Pass --force to delete the webhook and poll anyway.)",
  );
  process.exit(1);
}

const stop = () => void bot.stop();
process.once("SIGINT", stop);
process.once("SIGTERM", stop);

await bot.start({
  allowed_updates: [...ALLOWED_UPDATES],
  onStart: (me) => console.log(`✓ @${me.username} is polling (dev). Ctrl+C to stop.`),
});
