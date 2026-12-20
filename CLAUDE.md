# CLAUDE.md — AQUA MASTER

You are building the MVP for **AQUA MASTER**, an aquarium-services business in Uzbekistan
(Tashkent + all regions, 24/7). The repo is a **create-t3-app** app (generated with v7.40.0 in M0:
Drizzle + tRPC + Tailwind, no auth — see decisions A2/A12).
Your job is to build the MVP on top of it, milestone by milestone, and to **ask the owner
(the user) business and architecture questions** at the right moments instead of guessing.

## Read these first (in order)

1. `docs/specs/00-overview.md` — product, MVP scope, out-of-scope, milestones + acceptance criteria
2. `docs/specs/01-architecture.md` — repo layout, data model, env, deployment, future path
3. `docs/specs/02-telegram-bot.md` — bot flows, texts, keyboards, staff notifications
4. `docs/specs/03-website.md` — sitemap, page specs, content model, media, SEO
5. `docs/specs/04-decisions.md` — open questions (with recommended defaults) + decision log

## What the MVP is (and is not)

**In scope**
- A static, media-rich "show-off" marketing website (Next.js, content in code, no CMS) whose
  booking/contact CTAs deep-link to the Telegram bot, and which links to the Telegram channel
  and Instagram.
- A Telegram bot: `/start` → welcome template message → ask for phone number → save the person
  as a potential client → notify staff. No Mini App.
- A Postgres database the owner can query directly (e.g. `pnpm db:studio`).

**Out of scope — do NOT build unless the user explicitly asks**
CMS / admin panel, CRM UI, auth/login flows, shop/products/orders/payments, Telegram Mini App,
mobile app, marketing broadcasts, blog/knowledge base, staff reply-relay, forum topics,
queues/workers, Kafka, monorepo migration.

Keep the schema and code shaped so these can be added later (see "Future path" in
`01-architecture.md`), but do not implement them.

## How to work

1. **Milestone 0 first: audit the scaffold.** Inspect `package.json`, `src/env.js`, `src/server/`,
   `drizzle.config.ts` / `prisma/`, `next.config.*`, and report: Next.js version, ORM, whether
   NextAuth / tRPC / Tailwind are present, package manager. Adapt every spec to what is actually
   installed (specs show Drizzle; translate to Prisma if that is what the scaffold uses).
2. **Work one milestone at a time** (`00-overview.md` → Milestones). Before starting a
   milestone, open `04-decisions.md`, find the open questions tagged with that milestone, and
   ask them with the `AskUserQuestion` tool (≤4 questions per call, recommended option first,
   labelled "(Recommended)"). Don't ask everything up front; don't ask questions already answered.
3. **Record every answer** in `04-decisions.md` (status → `decided`, plus the answer and date).
   Treat that file as the source of truth over the other specs when they conflict.
4. If the user says "use defaults" / doesn't care, apply the recommended default and record it.
5. At the end of each milestone: run typecheck + lint + build, walk through the milestone's
   acceptance criteria, give the user a short summary and what they need to test manually, and
   suggest a commit message. Commit only when the user asks.
6. If something in the specs is wrong for the installed versions (e.g. Next.js 15 vs 16
   `middleware.ts` vs `proxy.ts`, library API changes), check the library's current docs,
   follow them, and note the deviation in `04-decisions.md`.

## Never invent business facts

Prices, phone numbers, staff names, stats ("500+ aquariums"), testimonials, addresses,
domain, Instagram handle, bot username: never make these up. Use a visible placeholder
`TODO(owner): …` in content files and list all remaining placeholders at the end of each
milestone. The phone numbers in the welcome template (`+998901234567`) are placeholders.

## Commands (verify against package.json in M0)

```bash
pnpm dev            # web process: Next.js dev server
pnpm api:dev        # api process (api.aquamaster.uz): /health, /trpc/*
pnpm bot:dev        # bot process: long polling locally (dev bot token); webhook on the VPS
pnpm bundle         # production bundle → dist/{web,api,bot,migrate} + release/*.tgz
pnpm db:generate    # drizzle-kit generate (migrations)
pnpm db:migrate     # apply migrations
pnpm db:push        # dev only
pnpm db:studio      # browse data (this is the owner's "CRM" for now)
pnpm test           # vitest unit tests (pure functions)
pnpm typecheck && pnpm lint && pnpm build
```

## Code rules

- TypeScript strict; no `any`; validate external input (Telegram updates, env, query params) with Zod.
- **Business logic lives in `src/server/services/`** (plain functions taking `db` + input).
  Bot handlers and route handlers stay thin and call services. This is what makes a later move
  to a monorepo `packages/core` trivial.
- Bot code lives in `src/server/bot/`. It must not import React/Next UI code.
- UI components (`src/components/`) are presentational: props in, markup out, no data fetching,
  no hardcoded copy. Pages compose them.
- All user-facing copy lives in `messages/{uz,ru}.json` (UI chrome), `src/content/*` (localized
  site content) or `src/server/bot/texts.ts` (bot texts). No string literals in components.
- Uzbek is written in Latin script. Use the apostrophe style of the owner's template (`o‘`, `g‘`,
  U+2018) consistently everywhere.
- Telegram messages are sent as **plain text** (no `parse_mode`) unless you escape properly.
- Env vars: website → `src/env.js` (`@t3-oss/env-nextjs`); api/bot/migrate → `src/server/env.ts`
  (per-process zod groups). Update `.env.example` when adding one.
- Three separate processes (web, api, bot) — keep them independent: the website never imports
  `src/server/*`, Next.js has no `/api` routes (the API lives on api.aquamaster.uz).
- All `t.me` links are built with `src/lib/telegram-links.ts`. Never hand-write a bot deep link.
- Telegram user ids are 64-bit: store as `bigint` (mode `number` is safe, ids are ≤ 52 bits).
- Don't upgrade major dependency versions, and don't add heavy dependencies (UI kits, animation
  libs, CMS, state managers), without asking.
- No secrets in git. Use a separate **dev bot token** locally; the production bot runs as its own
  webhook process on the VPS (bot.aquamaster.uz → 127.0.0.1:4001; one running bot per token).

## Definition of done (MVP)

See acceptance criteria in `00-overview.md`. In short: every CTA on the site lands in the bot
with a source payload; `/start` saves the person and sends the template; sharing a phone saves it
and staff see it in the staff group within seconds; site is fast on mid-range Android over 4G;
deployed as three processes on the VPS (see `docs/deploy.md`).
