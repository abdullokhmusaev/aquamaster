# Deploy — VPS + Docker (decision A3)

Topology: one VPS runs **Caddy** (HTTPS, Let's Encrypt) → **app** (Next.js standalone: website + bot
webhook). Postgres is your own server (decision A13) — ideally the same host or the same datacenter.

> Data-law note (not legal advice): Uzbekistan's ZRU-1125 (in force 27 Mar 2026) narrowed mandatory
> in-country storage, but storing names/phones/Telegram ids abroad requires meeting a cross-border
> condition. A VPS + DB in Uzbekistan removes the question. Confirm with a local lawyer.

## 0. Owner prerequisites (TODO(owner))

- [ ] Domain (B13), DNS `A` record (and `www`) → VPS IP
- [ ] Production bot in @BotFather (separate from the dev bot) — token + username
- [ ] Staff group created, production bot added (get the id with `/chatid`, see step 4)
- [ ] Postgres database + user for the app; connection string reachable from the VPS
- [ ] Optional: GA4 id, Yandex Metrica id, Search Console / Yandex Webmaster verification codes

## 1. Server

Docker Engine + Compose plugin; open ports 80 and 443. Clone the repo on the server.

## 2. Config

```bash
cp .env.example .env.production   # then edit; never commit it
```

Required: `DATABASE_URL`, `TELEGRAM_BOT_TOKEN` (production), `TELEGRAM_WEBHOOK_SECRET`
(`openssl rand -hex 32`), `NEXT_PUBLIC_SITE_URL=https://<domain>`, `SITE_DOMAIN=<domain>`,
`NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`. `TELEGRAM_STAFF_CHAT_ID` can be filled after step 4.

Compose reads `NEXT_PUBLIC_*` + `SITE_DOMAIN` from the shell/`.env` for build args, so run it as:

```bash
alias dc='docker compose --env-file .env.production'
```

`NEXT_PUBLIC_*` values are baked in at build time → **rebuild after changing them**.

## 3. Build, migrate, start

```bash
dc build
dc run --rm tools pnpm db:migrate     # creates aquamaster_* tables
dc run --rm tools pnpm db:smoke       # optional: exercises services in a rolled-back transaction
dc up -d app caddy
curl -I https://<domain>/uz           # 200
```

## 4. Bot

```bash
dc run --rm tools pnpm bot:setup      # setWebhook(https://<domain>/api/telegram/webhook) + commands + descriptions
curl -X POST https://<domain>/api/telegram/webhook   # must answer 401 (no secret)
```

Send `/chatid` in the staff group → put the id into `TELEGRAM_STAFF_CHAT_ID` →
`dc up -d app` (runtime var, no rebuild needed).

## 5. Acceptance (M6)

- [ ] `/start` in the production bot → template + phone prompt; staff group gets 🆕
- [ ] Tap a website CTA on a real phone → bot opens with the page payload (check `aquamaster_start_event`)
- [ ] Share contact → staff group gets 📞 within seconds
- [ ] `https://<domain>/sitemap.xml`, `/robots.txt` OK; submit sitemap in Google Search Console + Yandex Webmaster
- [ ] Pin `https://<domain>/book?src=tgch_pin` in the channel and `…?src=ig_bio` in the Instagram bio

## Updates

```bash
git pull && dc build && dc run --rm tools pnpm db:migrate && dc up -d app
```

## Browsing data

`pnpm db:studio` from a dev machine with `DATABASE_URL` pointing at production (read carefully —
it's live data), or any SQL client. Tables: `aquamaster_potential_client`, `aquamaster_client`,
`aquamaster_start_event`. Promote someone to client: the `promoteToClient` service (no UI yet).
