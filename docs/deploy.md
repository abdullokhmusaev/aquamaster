# Deploy — build locally, ship a bundle, run three processes (decisions A3, A15, A16)

```
aquamaster.uz        ──▶  web  (Next.js standalone)   127.0.0.1:3000   web/server.js
api.aquamaster.uz    ──▶  api  (Node HTTP + tRPC)     127.0.0.1:4000   api/index.mjs
Telegram  ◀── long polling ──  bot                     (no port)        bot/index.mjs
                     api, bot ──▶ Postgres on the VPS (127.0.0.1:5432)
```

Each process is independent: start, stop, restart, log and monitor them separately. The website
needs no database and no bot secrets. The bot needs no public URL (long polling), so it works
before DNS/TLS exist. How you supervise them (systemd, pm2, tmux…) and how you expose ports
(nginx, direct, …) is up to you — examples below are just a starting point.

> Data-law note (not legal advice): with the VPS + Postgres in Uzbekistan, personal data stays in
> the country (ZRU-1125). Confirm with a local lawyer.

## 1. Build on your machine

```bash
cp .env.example .env.production     # once; production PUBLIC values (gitignored)
#   NEXT_PUBLIC_SITE_URL=https://aquamaster.uz
#   NEXT_PUBLIC_TELEGRAM_BOT_USERNAME=<production bot>
#   NEXT_PUBLIC_INSTAGRAM_URL=…, analytics ids…
pnpm bundle                         # → dist/  +  release/aquamaster-<sha>.tgz
```

`NEXT_PUBLIC_*` are baked into the website at build time → rebuild after changing them.
Everything else is read at runtime from the VPS `.env`.

compress the dist folder

`build_name=build-$(date +%FT%H-%M) && COPYFILE_DISABLE=1 tar --no-mac-metadata -cvf "${build_name}.tar" -s "/^dist/${build_name}/" dist`


## 2. Ship

```bash
scp release/aquamaster-<sha>.tgz user@vps:/opt/aquamaster/releases/
```

## 3. On the VPS (once)

- Node.js **22+** (`node --version`); nothing else — no `npm install`, no build tools.
- Postgres: database + user for the app.
- `/opt/aquamaster/.env` — from `dist/.env.example`, with production values:
  `DATABASE_URL`, `TELEGRAM_BOT_TOKEN` (production bot), `TELEGRAM_STAFF_CHAT_ID`,
  `NEXT_PUBLIC_SITE_URL` (also used by the bot's buttons and the API's CORS), ports/hosts.

Suggested layout:

```
/opt/aquamaster/
  .env
  releases/aquamaster-<sha>.tgz
  releases/<sha>/          # unpacked bundle
  current -> releases/<sha>
```

## 4. Release

```bash
cd /opt/aquamaster
mkdir -p releases/<sha> && tar -xzf releases/aquamaster-<sha>.tgz -C releases/<sha>
ln -sfn releases/<sha> current

node --env-file=.env current/migrate/index.mjs          # apply DB migrations (idempotent)
# then (re)start the three processes:
node --env-file=.env --enable-source-maps current/api/index.mjs
node --env-file=.env --enable-source-maps current/bot/index.mjs
node --env-file=.env current/web/server.js
```

Rollback: point `current` at the previous release and restart (migrations are forward-only).

## 5. Check

```bash
curl -s http://127.0.0.1:4000/health        # {"status":"ok","db":true}  (503 if the DB is down)
curl -sI http://127.0.0.1:3000/uz           # 200
cat current/VERSION                         # git sha + build time
```

Bot: process log shows `[bot] @<username> polling`; `/start` in Telegram → template + phone prompt.
Staff group: add the bot, send `/chatid`, put the id into `.env` → restart only the bot.

## Media (video clips + posters)

The clips are **not** part of the bundle (≈120 MB). Build them once on your machine, copy the folder to
the web server, and let nginx serve it:

```bash
pnpm media:clips                                   # originals in static/<topic>/ → static/optimized/
rsync -av static/optimized/ user@vps:/var/www/aquamaster-media/clips/
```

```nginx
# inside the aquamaster.uz server block (same origin → no CORS, no extra DNS)
location /media/clips/ {
    alias /var/www/aquamaster-media/clips/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    add_header Accept-Ranges bytes;          # video seeking
    access_log off;
}
```

Default `NEXT_PUBLIC_MEDIA_BASE_URL` is `/media/clips`. To use another host (e.g. `https://media.aquamaster.uz`)
set it in `.env.production` and rebuild (it is baked in at build time). Locally: `pnpm media:serve` +
`NEXT_PUBLIC_MEDIA_BASE_URL=http://localhost:4100` in `.env`.

After re-encoding a clip, change its file name or bump it (cache is `immutable`).

## Process notes

| process | env it needs | port | logs prefix | restart when |
|---|---|---|---|---|
| web | `HOSTNAME`, `PORT` (+ baked-in `NEXT_PUBLIC_*`) | 3000 | Next.js | new release |
| api | `DATABASE_URL`, `API_HOST`, `API_PORT`, `API_CORS_ORIGINS`/`NEXT_PUBLIC_SITE_URL` | 4000 | `[api]` | new release, `.env` change |
| bot | `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_STAFF_CHAT_ID`, `NEXT_PUBLIC_*` links | — | `[bot]` | new release, `.env` change |
| migrate | `DATABASE_URL` | — | `[migrate]` | before starting a new release |

- Run exactly **one** bot process per token. Two pollers (or your laptop with the production
  token) → Telegram `409 Conflict`. Use a separate dev bot locally.
- api and bot shut down gracefully on `SIGTERM` (finish in-flight work, close the DB pool).
- Missing/invalid env → the process exits immediately with a list of the bad variables.
- Images on the website are optimized by sharp's WebAssembly build (bundled; platform-neutral).
  Results are cached in `current/web/.next/cache/images`.

### Example: systemd (optional)

`/etc/systemd/system/aquamaster-api.service` (same pattern for `-bot` and `-web`):

```ini
[Unit]
Description=AQUA MASTER api
After=network.target postgresql.service

[Service]
User=aquamaster
WorkingDirectory=/opt/aquamaster
ExecStart=/usr/bin/node --env-file=/opt/aquamaster/.env --enable-source-maps current/api/index.mjs
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

`journalctl -u aquamaster-api -f` to follow logs.

### Exposing the sites

web and api bind to `127.0.0.1` by default. Either put your reverse proxy in front
(`aquamaster.uz → 127.0.0.1:3000`, `api.aquamaster.uz → 127.0.0.1:4000`, plus TLS), or set
`HOSTNAME=0.0.0.0` / `API_HOST=0.0.0.0` and open the ports. The bot needs neither.

## Browsing data

`psql "$DATABASE_URL"` on the VPS, or `pnpm db:studio` from your machine through an SSH tunnel
(`ssh -L 5432:127.0.0.1:5432 user@vps`, careful: live data). Tables:
`aquamaster_potential_client`, `aquamaster_client`, `aquamaster_start_event`.
