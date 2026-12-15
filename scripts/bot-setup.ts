/**
 * Configure the bot on Telegram's side: webhook, commands, descriptions (uz default + ru).
 *
 *   pnpm bot:setup                 # everything (needs NEXT_PUBLIC_SITE_URL = public https origin)
 *   pnpm bot:setup --no-webhook    # only commands + descriptions (e.g. for the dev bot)
 *
 * Reads env from `.env` if present, otherwise from the shell (e.g. production env exported in CI).
 */
import { Api } from "grammy";

import { env } from "~/env";
import { ALLOWED_UPDATES } from "~/server/bot/create-bot";
import { isPublicHttpsUrl } from "~/server/bot/keyboards";
import { BOT_LOCALES, t } from "~/server/bot/texts";

const token = env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("✗ TELEGRAM_BOT_TOKEN is not set");
  process.exit(1);
}
const api = new Api(token);
const skipWebhook = process.argv.includes("--no-webhook");

const me = await api.getMe();
console.log(`Bot: @${me.username} (${me.id})`);

if (!skipWebhook) {
  if (!env.TELEGRAM_WEBHOOK_SECRET) {
    console.error("✗ TELEGRAM_WEBHOOK_SECRET is not set");
    process.exit(1);
  }
  if (!isPublicHttpsUrl(env.NEXT_PUBLIC_SITE_URL)) {
    console.error(`✗ NEXT_PUBLIC_SITE_URL must be a public https URL (got ${env.NEXT_PUBLIC_SITE_URL})`);
    process.exit(1);
  }
  const url = `${env.NEXT_PUBLIC_SITE_URL}/api/telegram/webhook`;
  await api.setWebhook(url, {
    secret_token: env.TELEGRAM_WEBHOOK_SECRET,
    allowed_updates: [...ALLOWED_UPDATES],
  });
  console.log(`✓ webhook → ${url}`);
}

for (const locale of BOT_LOCALES) {
  const tx = t(locale);
  // Uzbek is the default (no language_code); other locales are set per language.
  const language_code = locale === "uz" ? undefined : locale;
  if (tx.shortDescription.length > 120) throw new Error(`${locale} short description > 120 chars`);
  if (tx.description.length > 512) throw new Error(`${locale} description > 512 chars`);

  await api.setMyCommands([{ command: "start", description: tx.startCommand }], { language_code });
  await api.setMyShortDescription(tx.shortDescription, { language_code });
  await api.setMyDescription(tx.description, { language_code });
  console.log(`✓ commands + descriptions (${locale}${language_code ? "" : ", default"})`);
}

const info = await api.getWebhookInfo();
console.log("Webhook info:", JSON.stringify(info, null, 2));
