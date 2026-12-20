import type { AddressInfo } from "node:net";

import { Bot } from "grammy";
import type { BotFullInfo, Update } from "grammy/types";
import { afterEach, describe, expect, it } from "vitest";

import type { BotContext } from "./context";
import { buildWebhookUrl, createBotServer, isValidSecret, WEBHOOK_PATH, type BotMode } from "./server";

const SECRET = "s".repeat(40);
const botInfo = {
  id: 1,
  is_bot: true as const,
  first_name: "Test",
  username: "test_bot",
  can_join_groups: true,
  can_read_all_group_messages: false,
  supports_inline_queries: false,
  can_connect_to_business: false,
  has_main_web_app: false,
  has_topics_enabled: false,
  allows_users_to_create_topics: false,
  supports_guest_queries: false,
  needs_inline_query_location: false,
  has_topic_sidebar: false,
  can_manage_bots: false,
  supports_join_request_queries: false,
} satisfies BotFullInfo;

const update: Update = {
  update_id: 7,
  message: {
    message_id: 1,
    date: 0,
    chat: { id: 42, type: "private", first_name: "Ali" },
    from: { id: 42, is_bot: false, first_name: "Ali" },
    text: "salom",
  },
};

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
});

async function start(mode: BotMode, dbOk = true) {
  // botInfo given → no getMe call; no handler replies → no Telegram API calls.
  const bot = new Bot<BotContext>("123:" + "x".repeat(35), { botInfo });
  const seen: number[] = [];
  bot.on("message", (ctx) => void seen.push(ctx.update.update_id));
  const server = createBotServer({ bot, mode, secret: SECRET, pingDb: async () => dbOk, log: () => undefined });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  close = () => new Promise((r) => server.close(() => r()));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { base, seen };
}

const post = (url: string, headers: Record<string, string>, body: string) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body });

describe("bot http server", () => {
  it("delivers an update with the right secret", async () => {
    const { base, seen } = await start("webhook");
    const res = await post(base + WEBHOOK_PATH, { "x-telegram-bot-api-secret-token": SECRET }, JSON.stringify(update));
    expect(res.status).toBe(200);
    expect(seen).toEqual([7]);
  });

  it("rejects a wrong or missing secret without handling the update", async () => {
    const { base, seen } = await start("webhook");
    const wrong = await post(base + WEBHOOK_PATH, { "x-telegram-bot-api-secret-token": "nope" }, JSON.stringify(update));
    const missing = await post(base + WEBHOOK_PATH, {}, JSON.stringify(update));
    expect([wrong.status, missing.status]).toEqual([401, 401]);
    expect(seen).toEqual([]);
  });

  it("answers 400 for a non-JSON body and 405 for GET", async () => {
    const { base } = await start("webhook");
    const bad = await post(base + WEBHOOK_PATH, { "x-telegram-bot-api-secret-token": SECRET }, "{oops");
    expect(bad.status).toBe(400);
    expect((await fetch(base + WEBHOOK_PATH)).status).toBe(405);
  });

  it("has no webhook route in polling mode", async () => {
    const { base } = await start("polling");
    const res = await post(base + WEBHOOK_PATH, { "x-telegram-bot-api-secret-token": SECRET }, JSON.stringify(update));
    expect(res.status).toBe(404);
  });

  it("reports health with db status and mode", async () => {
    const ok = await start("webhook");
    expect(await (await fetch(ok.base + "/health")).json()).toEqual({ status: "ok", db: true, mode: "webhook" });
    await close?.();
    const down = await start("polling", false);
    const res = await fetch(down.base + "/health");
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: "degraded", db: false, mode: "polling" });
  });
});

describe("helpers", () => {
  it("builds the webhook url", () => {
    expect(buildWebhookUrl("https://bot.aquamaster.uz/")).toBe("https://bot.aquamaster.uz/telegram/webhook");
  });
  it("compares secrets", () => {
    expect(isValidSecret(SECRET, SECRET)).toBe(true);
    expect(isValidSecret(SECRET.slice(1), SECRET)).toBe(false);
    expect(isValidSecret(undefined, SECRET)).toBe(false);
  });
});
