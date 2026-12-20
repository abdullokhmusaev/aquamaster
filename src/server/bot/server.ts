// The bot process's own HTTP server (decision A5, revised 2026-12-20). No Next.js, no React.
//
//   GET  /health            → { status, db, mode }          (uptime checks; always on)
//   POST /telegram/webhook  → one Telegram update per request (webhook mode only)
//
// Telegram only delivers to https://, so nginx (bot.aquamaster.uz) terminates TLS and proxies to
// BOT_HOST:BOT_PORT. Every request must carry X-Telegram-Bot-Api-Secret-Token = our secret.
import { timingSafeEqual } from "node:crypto";
import http from "node:http";

import { webhookCallback, type Bot } from "grammy";

import type { BotContext } from "./context";

export const WEBHOOK_PATH = "/telegram/webhook";
const SECRET_HEADER = "x-telegram-bot-api-secret-token";
/** Telegram updates are a few KB; anything bigger is not from Telegram. */
const MAX_BODY_BYTES = 1024 * 1024;

export type BotMode = "webhook" | "polling";

/** Public URL Telegram should POST to, from the base URL in env. */
export function buildWebhookUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, "")}${WEBHOOK_PATH}`;
}

/** Constant-time comparison of the secret header. */
export function isValidSecret(header: string | string[] | undefined, secret: string): boolean {
  const value = Array.isArray(header) ? header[0] : header;
  if (!value) return false;
  const a = Buffer.from(value);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export interface BotServerOptions {
  bot: Bot<BotContext>;
  mode: BotMode;
  /** Required in webhook mode. */
  secret?: string;
  pingDb: () => Promise<boolean>;
  log?: (line: string) => void;
}

export function createBotServer({ bot, mode, secret, pingDb, log = console.log }: BotServerOptions): http.Server {
  if (mode === "webhook" && !secret) throw new Error("webhook mode needs a secret");

  // Handlers run inside bot.errorBoundary, so a failing handler still answers 200 (no redelivery,
  // no duplicate replies). If a handler is slow, answer 200 after 25 s and let it finish in the
  // background instead of making Telegram retry the same update.
  // Only created in webhook mode: grammY makes bot.start() (polling) throw once a callback exists.
  const handleUpdate =
    mode === "webhook" ? webhookCallback(bot, "http", { onTimeout: "return", timeoutMilliseconds: 25_000 }) : undefined;

  const sendJson = (res: http.ServerResponse, status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    res.end(JSON.stringify(body));
  };

  return http.createServer((req, res) => {
    const started = Date.now();
    const path = (req.url ?? "/").split("?")[0] ?? "/";
    res.on("finish", () => log(`[bot] ${req.method} ${path} ${res.statusCode} ${Date.now() - started}ms`));

    if (path === "/health" && (req.method === "GET" || req.method === "HEAD")) {
      void pingDb().then((dbOk) =>
        sendJson(res, dbOk ? 200 : 503, { status: dbOk ? "ok" : "degraded", db: dbOk, mode }),
      );
      return;
    }

    if (path === WEBHOOK_PATH && handleUpdate && secret) {
      if (req.method !== "POST") return sendJson(res, 405, { error: "method_not_allowed" });
      // Check the secret ourselves first: rejects strangers before any body parsing / Telegram call.
      if (!isValidSecret(req.headers[SECRET_HEADER], secret)) return sendJson(res, 401, { error: "unauthorized" });
      if (Number(req.headers["content-length"] ?? 0) > MAX_BODY_BYTES) {
        return sendJson(res, 413, { error: "too_large" });
      }
      handleUpdate(req, res).catch((err: unknown) => {
        // Only reached for unreadable bodies (bad JSON); handler errors are caught by the bot.
        console.error("[bot] webhook request failed:", err);
        if (!res.headersSent) sendJson(res, 400, { error: "bad_request" });
      });
      return;
    }

    sendJson(res, 404, { error: "not_found" });
  });
}
