# AQUA MASTER

Marketing website + Telegram bot for AQUA MASTER (aquarium services, Uzbekistan).
Specs: [`docs/specs/`](docs/specs/) · decisions: [`docs/specs/04-decisions.md`](docs/specs/04-decisions.md).

Stack: Next.js 15 (App Router) · Tailwind 4 · Drizzle + Postgres · grammY · tRPC (plumbing only) · Vitest.

## Setup

```bash
corepack enable pnpm    # pnpm version is pinned in package.json
pnpm install
cp .env.example .env    # fill in DATABASE_URL, dev bot token, etc.
pnpm db:migrate         # apply migrations
pnpm dev
```

## Commands

```bash
pnpm dev                 # Next.js dev server
pnpm test                # unit tests (vitest)
pnpm typecheck && pnpm lint && pnpm build
pnpm db:generate         # create a migration from schema changes
pnpm db:migrate          # apply migrations
pnpm db:studio           # browse data — the owner's "CRM" for now
pnpm db:smoke            # exercise customer services against DATABASE_URL (rolled back)
pnpm bot:dev             # run the DEV bot with long polling
pnpm bot:setup           # webhook + commands + descriptions (production env)
pnpm media:optimize      # media-src/ originals → public/media WebP + manifest
```

## Telegram bot setup

1. In @BotFather create **two** bots: production (e.g. `@aquamaster_bot`) and dev (e.g. `@aquamaster_dev_bot`).
2. Local `.env`: dev bot token in `TELEGRAM_BOT_TOKEN`, its username in `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`.
3. Create a private group "AQUA MASTER — Staff", add the dev bot, send `/chatid` there (with `pnpm bot:dev`
   running) and put the id into `TELEGRAM_STAFF_CHAT_ID`.
4. `pnpm bot:setup --no-webhook` sets the dev bot's commands/descriptions; `pnpm bot:dev` runs it.
5. Production: see [`docs/deploy.md`](docs/deploy.md) (VPS + Docker + Caddy).

Potential clients live in `aquamaster_potential_client`, clients in `aquamaster_client`, every `/start`
in `aquamaster_start_event` (open `pnpm db:studio`).
