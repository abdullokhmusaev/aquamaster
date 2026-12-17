import type { Api } from "grammy";

import { BOT_LOCALES, t } from "./texts";

/**
 * Commands + descriptions shown in Telegram (uz = default, ru by language). Idempotent, so the bot
 * process simply applies them on every start — no separate setup step.
 */
export async function syncBotProfile(api: Api): Promise<void> {
  for (const locale of BOT_LOCALES) {
    const tx = t(locale);
    const language_code = locale === "uz" ? undefined : locale;
    await api.setMyCommands([{ command: "start", description: tx.startCommand }], { language_code });
    await api.setMyShortDescription(tx.shortDescription, { language_code });
    await api.setMyDescription(tx.description, { language_code });
  }
}
