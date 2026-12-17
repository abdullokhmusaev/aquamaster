/**
 * API process — api.aquamaster.uz (plain Node HTTP server, no Next.js).
 *
 *   GET  /health     → { status, db }        (for monitoring / uptime checks)
 *   ALL  /trpc/*     → tRPC (future Mini App / mobile / admin clients)
 *
 *   dev:  pnpm api:dev
 *   prod: node --env-file=.env api/index.mjs
 *
 * Listens on API_HOST:API_PORT (default 127.0.0.1:4000). Put your own reverse proxy / TLS in front.
 */
import http from "node:http";

import { createHTTPHandler } from "@trpc/server/adapters/standalone";

import { closeDb, pingDb } from "~/server/db";
import { apiEnv } from "~/server/env";
import { appRouter } from "./root";
import { createTRPCContext } from "./trpc";

const env = apiEnv();
const allowedOrigins = new Set(
  (env.API_CORS_ORIGINS ?? env.NEXT_PUBLIC_SITE_URL ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean),
);

const trpc = createHTTPHandler({
  router: appRouter,
  basePath: "/trpc/",
  createContext: ({ req }) => {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
    }
    return createTRPCContext({ headers });
  },
  onError: ({ path, error }) => console.error(`[api] tRPC error on ${path ?? "?"}:`, error.message),
});

function sendJson(res: http.ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  const started = Date.now();
  const path = (req.url ?? "/").split("?")[0] ?? "/";
  res.on("finish", () => console.log(`[api] ${req.method} ${path} ${res.statusCode} ${Date.now() - started}ms`));

  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("access-control-allow-origin", origin);
    res.setHeader("vary", "origin");
    res.setHeader("access-control-allow-headers", "content-type, trpc-accept");
    res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  if (path === "/health") {
    void pingDb().then((dbOk) => sendJson(res, dbOk ? 200 : 503, { status: dbOk ? "ok" : "degraded", db: dbOk }));
    return;
  }
  if (path.startsWith("/trpc/")) {
    trpc(req, res);
    return;
  }
  sendJson(res, 404, { error: "not_found" });
});

server.listen(env.API_PORT, env.API_HOST, () => {
  console.log(`[api] listening on http://${env.API_HOST}:${env.API_PORT} (NODE_ENV=${env.NODE_ENV})`);
});

let stopping = false;
function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`[api] ${signal} — closing…`);
  server.close(() => {
    void closeDb().then(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
