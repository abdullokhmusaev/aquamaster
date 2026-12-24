# 04 — Open questions & decision log

How to use (for Claude Code):
- Before each milestone, ask the `open` questions tagged with it via `AskUserQuestion`
  (≤ 4 per call, recommended option first). Skip questions whose answer is already obvious
  from the repo (e.g. A1).
- After the answer: set `Status: decided`, fill `Answer` and `Date`. If the user says
  "use default", record the default.
- Add new questions here when something comes up that only the owner can decide.
- Record any deviation from the specs (e.g. a library API changed) under "Deviations".

Legend — **A** = architecture, **B** = business.

---

## M0 — Scaffold audit

### A1 · ORM
Detect from repo (Drizzle or Prisma). Specs use Drizzle; translate if Prisma. Ask only if neither.
Status: decided · Answer: Drizzle (0.41, postgres-js driver) — chosen at scaffold generation. · Date: 2026-12-15

### A2 · NextAuth / tRPC from the scaffold
Options: **Keep plumbing, don't use in MVP (Recommended)** · Remove NextAuth now · Remove both.
Why: tRPC will serve the future Mini App/mobile; auth will serve a future admin.
Status: decided · Answer: Scaffold regenerated with tRPC + Tailwind + Drizzle, **no auth** (NextAuth would require unused AUTH_SECRET/OAuth env vars). tRPC plumbing kept with a single `health.ping` procedure; provider not mounted in the site layout. Auth gets added together with a future admin. · Date: 2026-12-15

### A10 · Upgrade Next.js to the latest major
Options: **No — use scaffold versions for MVP (Recommended)** · Yes, upgrade now.
Status: decided · Answer: No major upgrade — Next 15 (min `^15.5.9`, React `^19.2.3` for the Dec-2025 security fixes; resolved 15.5.x / 19.x). · Date: 2026-12-15

### A12 · Scaffold source
The cloned repo was the **create-t3-app CLI source monorepo** (`cli/`, `www/`), not a generated app.
Status: decided · Answer: Generated a fresh app with `create-t3-app@7.40.0` (same version as the repo's CLI) and replaced the CLI/www source at the repo root (still in git history). · Date: 2026-12-15

### A13 · Local / dev database
Status: decided · Answer: Owner uses their own dedicated Postgres (own server or another provider); no Docker locally, so t3's `start-database.sh` was removed. `DATABASE_URL` is filled in `.env` by the owner. · Date: 2026-12-15

### A11 · Test runner
Options: **Vitest for pure functions only (phone, payloads) (Recommended)** · No tests in MVP.
Status: decided · Answer: Vitest (pure functions only). `pnpm test`. · Date: 2026-12-15

## M1 — Data layer

### A4 · Potential clients vs clients storage
Options: **One `customers` table with `stage` = potential | client (Recommended)** ·
Two tables `potential_clients` + `clients` (rows moved on conversion).
Why recommended: moving rows changes ids and breaks history (start events, future broadcasts);
"clients" is just a filter. A `client_profiles` 1:1 table can hold client-only data later.
Status: decided · Answer: **Two tables** — `aquamaster_potential_client` + `aquamaster_client`; a row is moved on conversion (`promoteToClient` service, one transaction). Per the note in `01-architecture.md`, `start_event` (and future broadcast deliveries) key on the stable `telegram_user_id`, not on a table row id. `client.telegram_user_id` is nullable (clients who never used the bot). · Date: 2026-12-15

## M2 — Telegram bot

### A5 · Where the bot runs
Options: **Webhook route inside the Next.js app (Recommended)** · Separate Node process (long polling) on a VPS.
Status: decided · ~~Answer (2026-12-15): webhook route inside the Next.js app.~~
**Revised 2026-12-16:** separate Node process with **long polling** (dev and production). Entry
`src/server/bot/main.ts` → bundle `bot/index.mjs`. Commands/descriptions are synced on every start
(no `bot:setup` step). No public endpoint needed; one poller per token. Webhook route and
`TELEGRAM_WEBHOOK_SECRET` removed.
**Revised 2026-12-20 (owner):** the bot process stays separate but is **event-driven via webhook**
and has its own port. Telegram POSTs each update to `https://bot.aquamaster.uz/telegram/webhook`
→ nginx (TLS) → `BOT_HOST:BOT_PORT` (default `127.0.0.1:4001`); the `X-Telegram-Bot-Api-Secret-Token`
header must equal `TELEGRAM_WEBHOOK_SECRET` (checked constant-time before anything else → 401).
Mode is picked from env: `TELEGRAM_WEBHOOK_URL` set → webhook (the process calls `setWebhook`
on every start, idempotent; no setup script); empty → long polling (local dev, owner's choice
"auto"). `GET /health` (`{status, db, mode}`) is served in both modes. Polling refuses to start
when the token has a webhook set (looks like production) unless `--force`. Public host:
own subdomain `bot.aquamaster.uz` (owner's choice over `api.aquamaster.uz/telegram/*`).

### B1 · Real contact data
Ask: real phone numbers and the name for each (template shows `+998901234567` twice as placeholders).
Status: decided · Answer: Not yet — placeholders `+998901234567` (Abraham, Noah) kept as `TODO(owner)` in `src/content/site.ts` (single source for site + bot). · Date: 2026-12-15

### B2 · Bot username and links
Ask: bot username (created in @BotFather? separate dev bot?), Instagram URL. Channel = t.me/AquaMaster_01.
Status: decided · Answer: Bots not created yet — `TODO(owner)` placeholders. Owner creates a prod bot + a separate dev bot in @BotFather. Instagram URL TODO. Channel = t.me/AquaMaster_01. · Date: 2026-12-15

### B3 · Bot texts
Ask to approve or edit: phone prompt, thank-you, "later" text, bot description (≤ 512 chars) and
short description (≤ 120 chars). Drafts in `02-telegram-bot.md`.
Status: decided · Answer: Use the spec drafts; all texts (incl. Russian translations drafted by Claude) live in `src/server/bot/texts.ts`, marked `TODO(owner): review`. · Date: 2026-12-15

### B4 · What staff get notified about
Options: **New person pressed Start + phone shared (Recommended)** · Every /start (including returning) + phone shared · Only phone shared.
Status: decided · Answer: **Every /start** (new → 🆕, returning → 🔁) + phone shared. · Date: 2026-12-15

### B5 · Staff group
Ask: is there a staff group already? Who's in it? (Bot will be added; id via `/chatid`.)
Options: **One private group for all staff (Recommended)** · Send to specific staff members' DMs.
Status: decided · Answer: One private staff group; bot added; id via `/chatid`. · Date: 2026-12-15

### B6 · Free-text / photo messages from users
Options: **Ack + forward to staff group (Recommended)** · Ack only (staff check nothing) · Ignore.
Note: staff reply back to the user via phone/username in MVP; in-bot reply relay is post-MVP.
Status: decided · Answer: Ack + forward to the staff group (header line with name/username/phone, then the message). · Date: 2026-12-15

### B7 · Bot language
Options: **Uzbek only for MVP (Recommended)** · Uzbek + Russian by `language_code`.
Status: decided · Answer: **Uzbek + Russian**, picked by Telegram `language_code` (`ru`/`uk`/`be` → Russian, otherwise Uzbek). Staff notifications stay in Uzbek. · Date: 2026-12-15

## M3 — Website foundation

### B8 · Website languages
Options: **Uzbek + Russian (Recommended)** · Uzbek only · Uzbek + Russian + English.
Status: decided · Answer: Uzbek + Russian. Russian copy drafted by Claude, marked `TODO(owner): review` in `src/content/*`. · Date: 2026-12-15

### A6 · Locale URLs
Options: **Always prefixed `/uz/…`, `/ru/…`; `/` → `/uz` (Recommended)** · Uzbek without prefix, `/ru/…` for Russian.
Status: decided · Answer: Always prefixed `/uz/…`, `/ru/…`; `/` → 307 `/uz` (next-intl middleware). · Date: 2026-12-15

### B12 · Brand assets
Ask: logo file, brand colors/fonts if any. Otherwise Claude proposes an aqua palette for approval.
Status: decided · Answer: Owner supplied the brand kit (`aqua-master-brand/`, logo concept 03 “aquarium tank”). Palette: navy `#0B2545`, teal `#0E7C86`, bright teal `#5FD3DC`, aqua light `#D5F1F3`, mist `#F4F8F9`, coral `#FF7A59`, slate `#4A6072`; font **Nunito** (Latin + Cyrillic). Tokens in `src/styles/globals.css` (`sea-*` scale remapped onto brand teal/navy; `coral-600/700` kept darker than brand coral so white-on-coral CTAs stay WCAG AA). Logo SVGs in `public/brand/`, favicons/PWA icons/manifest in `public/`, OG image `public/og-image-1200x630.png`. Telegram/Instagram avatars and the bot description picture are uploaded manually (BotFather). Supersedes the proposed Manrope/placeholder-wordmark palette. · Date: 2026-12-19

## M4 — Pages & media

### B9 · Prices on the site
Options: **"From" prices per service (owner gives numbers) (Recommended)** · No prices — "price depends on aquarium, write to us" · Full price table by tank volume.
Status: decided · Answer: "From" prices per service; numbers TODO(owner) — until set, the price block says the price depends on the aquarium and links to the bot. · Date: 2026-12-15

### B10 · Service pages grouping
Options: **7 pages as proposed in `03-website.md` (Recommended)** · Fewer pages (owner picks) · One page per template line (11).
Status: decided · Answer: 7 service pages as proposed; fish & food sales = a section (teaser), not a page. · Date: 2026-12-15

### B11 · Trust content
Ask: real numbers (years in business, aquariums served, clients), testimonials available? Permission to show Telegram screenshots?
Status: decided · Answer: Owner will provide real numbers + testimonials. Visible `TODO(owner)` slots meanwhile (trust stats); testimonials section renders only when real items exist. · Date: 2026-12-15

### B15 · Physical location
Options: **No public address — service-area business (Recommended if no showroom)** · Has a shop/showroom (address + map).
Status: decided · Answer: No public address — service-area business. · Date: 2026-12-15

### B16 · Fish & food sales on the site
Options: **Teaser section "order via Telegram" (Recommended)** · Simple static catalogue with photos (no cart) · Nothing.
Status: decided · Answer: Teaser section "order via Telegram" (no catalogue). · Date: 2026-12-15

### A7 · Video delivery
Options: **Hero loop self-hosted + other videos as click-to-load YouTube/Telegram-post embeds (Recommended)** ·
Self-host all short clips in /public · Video CDN (Bunny Stream / Mux).
Status: decided · Answer: Hero loop self-hosted in `public/media` (muted, poster, no autoplay on reduced-motion/Save-Data) + click-to-load facades for Telegram-post / YouTube embeds. · Date: 2026-12-15

### A8 · Image storage
Options: **Optimized images committed in `public/media` (Recommended for MVP)** · Object storage + CDN (Cloudflare R2 / S3).
Status: decided · Answer: Optimized images committed in `public/media`; originals in gitignored `media-src/`, processed by `pnpm media:optimize` (sharp) into WebP + a manifest with sizes and blur placeholders. · Date: 2026-12-15

### A14 · Small dependencies for M4
Status: decided · Answer: Add `qrcode` (build-time SVG QR of the bot link on Contacts, 0 KB client JS) and `sharp` (dev only, `scripts/optimize-media.ts`). · Date: 2026-12-15

## M5 — SEO & analytics

### A9 · Analytics
Options: **Yandex Metrica + Google Analytics 4 (Recommended)** · Only one of them · None for now.
Status: decided · Answer: Yandex Metrica + GA4, each enabled only when its env id is set; loaded `afterInteractive`; CTA clicks (`data-cta`) sent as `cta_click` event / `reachGoal`. Webvisor off by default (privacy); turn on in `src/components/site/analytics.tsx` if wanted. · Date: 2026-12-15

### B14 · Privacy notice page
Options: **Yes, short plain-language page (Recommended)** · No.
Status: decided · Answer: Yes — short plain-language page (built in M4), now also mentions website analytics. · Date: 2026-12-15

## M6 — Deploy

### A3 · Hosting
Options: **Vercel + Neon/Supabase Postgres in EU (Recommended)** · VPS (Docker) — possibly in Uzbekistan · AWS (SST/OpenNext).
Note: data-law reminder in `01-architecture.md` → owner should confirm with a lawyer.
Status: decided · ~~Answer (2026-12-15): VPS + Docker + Caddy.~~
**Revised 2026-12-16:** VPS managed fully by the owner (DevOps course project) — **no Docker, no
Caddy**. Build locally with `pnpm bundle`, copy the tarball to the VPS (scp/sftp), run three
plain `node` processes with one `.env`; Postgres runs locally on the VPS. Reverse proxy / TLS /
process supervision are the owner's choice. Runbook: `docs/deploy.md`.

### A15 · Process layout (added 2026-12-16)
Status: decided · Answer: three independent processes, monitored/debugged separately:
**web** (Next.js standalone, aquamaster.uz) · **api** (plain Node HTTP server, `api.aquamaster.uz`:
`/health`, `/trpc/*`; own subdomain so it never collides with page paths) · **bot** (long polling;
since 2026-12-20 webhook on `bot.aquamaster.uz` → `127.0.0.1:4001`, see A5).
Next.js has no `/api/*` routes; the website does not import `src/server/*` and needs no DB.
Plus a one-shot **migrate** entry. · Date: 2026-12-16

### A16 · Build & ship (added 2026-12-16)
Status: decided · Answer: `pnpm bundle` → `dist/{web,api,bot,migrate}` + `release/aquamaster-<sha>.tgz`.
web = Next standalone output (+ static, public); api/bot/migrate = single ESM files via esbuild
(all deps inlined) → no `npm install` on the VPS, only Node ≥ 22. Env split: `src/env.js` (web,
public, build-time) and `src/server/env.ts` (api/bot/migrate, runtime, per-process zod groups). · Date: 2026-12-16

### B13 · Domain
Ask: domain name (bought? which registrar? `.uz` requires local registration).
Status: decided · ~~Answer: Not yet — `NEXT_PUBLIC_SITE_URL` is TODO(owner) (aquamaster.uz + api.aquamaster.uz assumed). · Date: 2026-12-15~~
**Update 2026-12-24 (owner):** website is **https://aquamaster.uz**. The bot's welcome template now ends its contact block with a website line (`🌐 Veb-sayt: …` / `🌐 Сайт: …`) taken from `NEXT_PUBLIC_SITE_URL`, falling back to `https://aquamaster.uz` (`PRODUCTION_SITE_URL` in `src/content/site.ts`) when that isn't a public https URL.

---

## Decided

(move decided items here or mark them inline — keep answers short)

## Deviations from specs

- **2026-12-15 · M0** — Repo was the create-t3-app CLI source, not an app → regenerated (A12). Specs still apply.
- **2026-12-15 · M0** — Table prefix is `aquamaster_` (t3 multi-project `pgTableCreator`), e.g. `aquamaster_customer`.
- **2026-12-15 · M0** — `TELEGRAM_BOT_TOKEN` / `TELEGRAM_WEBHOOK_SECRET` are optional in `src/env.js` so the website can build without bot credentials; the bot code throws a clear error (and the webhook route answers 503) when they are missing.
- **2026-12-15 · M0** — Empty tRPC router breaks `createHydrationHelpers` typing → kept a trivial `health.ping` router.
- **2026-12-15 · M1** — Columns are `snake_case` in SQL (`casing: "snake_case"` in drizzle config + client) so the owner can query without quoting camelCase.
- **2026-12-15 · M1** — Service signatures take `telegramUserId` instead of a `customerId` (two tables, decision A4). Added `findPersonByTelegramId` and `promoteToClient`. `recordStart` takes `{ isNew }` so `first_start_payload` is only set on the very first start. `savePhone` returns `outcome: saved | unchanged | noted`.
- **2026-12-15 · M1** — `looksLikePhoneAttempt` doesn't count phone punctuation (`+ - ( ) .`) toward the "≤ 3 non-digit chars" limit; otherwise `+998 (90) 123-45-67` would be treated as chat text. Typed numbers also have dots stripped.
- **2026-12-15 · M1** — `pnpm db:smoke` runs every service against `DATABASE_URL` inside a rolled-back transaction. Verified once on an in-memory Postgres (PGlite, temporary, not a project dependency): migration applies on a clean DB and all services pass.
- **2026-12-15 · M2** — grammY 1.48: `bot.catch` only handles errors in **long polling**; with webhooks `handleUpdate` rethrows → the route would answer 500 and Telegram would redeliver (duplicate replies). All handlers therefore run inside `bot.errorBoundary(onError)` (same handler as `bot.catch`).
- **2026-12-15 · M2** — grammY's `webhookCallback` calls `bot.init()` (Telegram `getMe`) *before* checking the secret, so the route checks `X-Telegram-Bot-Api-Secret-Token` itself first (constant-time) → 401 without touching Telegram; 503 when the bot isn't configured.
- **2026-12-15 · M2** — Bot is built by a pure factory `createBot({ token, db, staffChatId, links })` (`src/server/bot/create-bot.ts`); `src/server/bot/index.ts` holds the env-bound lazy singleton `getBot()`.
- **2026-12-15 · M2** — Welcome inline buttons use the user's locale (`/uz` or `/ru`), and are hidden while `NEXT_PUBLIC_SITE_URL` isn't a public https URL (Telegram rejects localhost buttons).
- **2026-12-15 · M2** — Bot texts and staff notification copy both live in `src/server/bot/texts.ts`. Notes appended by the bot: `typed phone +998…` (when a verified phone is kept) and `⚠️ Boshqa odamning kontakti yuborildi (Name)`.
- **2026-12-15 · M2** — Albums (several photos with one `media_group_id`) are acknowledged once (best-effort, in-memory) but every item is forwarded.
- **2026-12-15 · M2** — `pnpm bot:dev` refuses to start when the token's bot has a webhook set (looks like production); `--force` overrides. Scripts read `.env` via `tsx --env-file-if-exists=.env`.
- **2026-12-15 · M2** — Verified all bot flows of the M2 checklist in a simulated run (fake Telegram API + in-memory PGlite; temporary, not committed). Real-device checks (Android/iOS/Desktop contact sharing) remain manual.
- **2026-12-15 · M3** — next-intl 4.17 on Next 15 → `src/middleware.ts` (Next 16 would use `proxy.ts`). No `NextIntlClientProvider`: no client component needs translations (labels are passed as props), so no messages ship to the browser.
- **2026-12-15 · M3** — Header/footer/sticky CTA are rendered by each page through `SiteShell` (`src/app/[locale]/_components/site-shell.tsx`) rather than by the layout, because layouts can't know the current page and every CTA must carry a page-specific payload (`w_<page>_header|footer|sticky`). Language switch = plain links to the same path in the other locale. Mobile menu = native `<details>`. Result: zero client JS for site chrome.
- **2026-12-15 · M3** — Social URLs live in env and are read via `src/lib/site-links.ts`; `src/content/site.ts` stays env-free so the bot and tests can import it.
- **2026-12-15 · M4** — Service icons are emoji (matching the owner's template style) instead of an icon set — no dependency, swap later if a designer provides icons.
- **2026-12-15 · M4** — Missing owner media renders as fixed-ratio `MediaPlaceholder`s with a visible `TODO(owner)` badge; FAQ answers, trust numbers, story, process details and prices are `null` in content and render as `TODO(owner)` badges until provided. Testimonials section is hidden while empty.
- **2026-12-15 · M4** — Image pipeline: `pnpm media:optimize` writes WebP + `src/content/media.generated.json` (width/height/blurDataURL); content references images by key via `image(key, alt)`, which fails the build for unknown keys. Verified end-to-end with synthetic test images (since removed).
- **2026-12-15 · M4** — Client JS only for: before/after slider, video facade, gallery filters + `<dialog>` lightbox, hero video. FAQ accordion uses native `<details>`.
- **2026-12-15 · M4** — Service pages fall back to the general process steps when a service has no specific steps yet. Per-page metadata (canonical + uz/ru/x-default alternates, OpenGraph) added already via `src/lib/metadata.ts`.
- **2026-12-15 · M4** — The Privacy page (B14 default) was built in M4 since it's linked from the footer.
- **2026-12-15 · M5** — A page-level `openGraph` replaces the inherited one (incl. the file-based image), so `pageMetadata` references `/<locale>/opengraph-image` explicitly. The OG image is generated statically per locale with `next/og`; Latin-only text (built-in font has no Cyrillic).
- **2026-12-15 · M5** — JSON-LD: `LocalBusiness` (home, contacts; placeholder phones omitted; no address per B15), `Service` (service pages), `BreadcrumbList` (inner pages), `FAQPage` only for answered questions (none yet → omitted). No `VideoObject` until real videos exist.
- **2026-12-15 · M5** — Inline analytics snippets are injected client-side by `next/script` (`afterInteractive`), so they aren't in the static HTML; verified in headless Chrome (analytics hosts blackholed).
- **2026-12-15 · M5** — Lighthouse 12 (mobile, simulated 4G) on the production build: performance 99 on /uz, /uz/gallery, /ru/services/aquarium-cleaning; LCP 2.0–2.2 s; CLS 0. Remaining a11y nit was the TODO badge contrast on the dark footer (fixed). Re-run on the real domain once owner media is in.
- **2026-12-15 · M5** — `robots.txt` disallows `/api/` and `/book` (redirect only).
- **2026-12-15 · M6** — Spec default was Vercel; owner chose VPS + Docker. `next.config.js` → `output: "standalone"` (sharp for image optimization is traced into the bundle). Docker build validates env with a dummy `DATABASE_URL` (the build never touches the DB) so a bad `NEXT_PUBLIC_*` fails the build. Docker isn't installed on the dev machine, so the image itself is untested; the standalone server was run and checked locally (pages, `/book`, webhook 503/401, image optimizer).
- **2026-12-15 · M0** — `next lint` is deprecated in Next 15.5 (removed in 16) but still works; kept as the scaffold ships it.
- **2026-12-16 · M6 rev.** — Owner reversed A3/A5 (see above). Removed: `Dockerfile`, `docker-compose.yml`, `deploy/Caddyfile`, `.dockerignore`, `src/app/api/*` (webhook + tRPC routes), `src/trpc/*` client plumbing and its deps (`@tanstack/react-query`, `@trpc/client`, `@trpc/react-query`, `server-only`), `scripts/bot-dev.ts`, `scripts/bot-setup.ts`, `SITE_DOMAIN`, `TELEGRAM_WEBHOOK_SECRET`. Added `esbuild` (devDependency, bundler for api/bot/migrate). M2 deviations about the webhook route / `bot:dev` webhook guard no longer apply; the `errorBoundary` is kept so a later switch back to webhooks needs no handler change.
- **2026-12-16 · M6 rev.** — Cross-platform bundle: Next's standalone trace copies **native** sharp for the build machine (darwin-arm64), which would crash image optimization on the Linux VPS. `pnpm bundle` removes the native `@img/sharp-*` packages and installs `@img/sharp-wasm32` (same version) into `dist/web` — slower than native but OS/CPU-independent; verified `/_next/image` returns AVIF from the bundle. If image CPU becomes an issue, build on Linux (or install native sharp on the VPS) instead. `typescript` is excluded from the standalone trace.
- **2026-12-16 · M6 rev.** — `tsx` dev scripts: `pnpm api:dev` / `pnpm bot:dev` use `tsx watch` (restart on change). `drizzle.config.ts` reads `DATABASE_URL` through `src/server/env.ts`. Migrations on the VPS run via `drizzle-orm`'s migrator (`migrate/index.mjs`), no drizzle-kit needed there.
- **2026-12-16 · M6 rev.** — Verified from an unpacked tarball with plain `node --env-file`: migrate (on PGlite socket server, temporary), api `/health` 200 `{db:true}` + `/trpc/health.ping` + 404 + CORS allow/deny + SIGTERM shutdown, web pages/`/book`/no `/api`/image optimizer, bot exits with a clear env error without a token and logs Telegram 401 with an invalid one. Real-token polling remains a manual check.
- **2026-12-18 · M4 media** — Owner supplied 60 videos from the Telegram channel (`static/<topic>/`, gitignored). `pnpm media:clips` (ffmpeg) re-encodes them: vertical 720×1280 → 540×960; Telegram round videos → centre-cropped 336×336 **squares** (drops the circle corners and baked-in "TELEGRAM" watermark); H.264 CRF 26–27, AAC mono 64k, `+faststart`, plus a poster JPEG each. 395 MB → ~119 MB for 57 clips (post 20 = 1 s, posts 76/77 = third-party signage are skipped). Output `static/optimized/` is **not** in the bundle: owner copies it to the web server and nginx serves it at `NEXT_PUBLIC_MEDIA_BASE_URL` (default `/media/clips`; dev `http://localhost:4100` via `pnpm media:serve`). Supersedes the "videos as Telegram/YouTube embeds" default of A7 for these clips; hero loop is still TODO(owner).
- **2026-12-18 · M4 media** — Loading rule: posters load with the page, the `<video>` element only exists inside the lightbox `<dialog>` after a tap (`ClipGrid`), so no video bytes are fetched until requested; closing stops the download. Clip catalog + uz/ru titles: `src/content/gallery.ts` (`VIDEOS`); per-service clips: `Service.videoIds`; home: `HOME_VIDEO_IDS`; `/gallery` shows the `featured` clips ("Eng yaxshilari") with topic filter chips.
- **2026-12-18 · M4 media** — Services: `home-office-service` split into `home-service` + `office-service`; new `regional-service` ("Viloyatlarda xizmat ko‘rsatish", featured) for the Jizzax/Zomin trip. Old URL 308-redirects to `home-service` (`next.config.js`). `fish-disease-consulting` has no matching footage and shows none. Service copy is a draft for the owner to review (no claims beyond what the footage shows).
- **2026-12-20 · A5 webhook** — grammY 1.48: once `webhookCallback()` has been created, `bot.start()` throws ("already started via webhooks"), so the callback is only created in webhook mode. Callback options `onTimeout: "return"`, 25 s: a slow handler gets a 200 and finishes in the background instead of Telegram redelivering the update (duplicate replies). Handlers already run in `bot.errorBoundary`, so handler errors also answer 200; only an unreadable body answers 400. Shutdown keeps the webhook registered (Telegram queues updates during a restart). New env: `TELEGRAM_WEBHOOK_URL`, `TELEGRAM_WEBHOOK_SECRET`, `BOT_HOST`, `BOT_PORT`. Code: `src/server/bot/server.ts` (+ `server.test.ts`), `src/server/bot/main.ts`.
- **2026-12-19 · B12 brand** — Removed the generated `opengraph-image.tsx` (Latin-only, no logo); the brand OG PNG is served statically from `public/` and referenced explicitly in `layout.tsx` and `src/lib/metadata.ts` (a page-level `openGraph` replaces the inherited one). `Logo` component renders the outlined SVG logos (header: horizontal, footer: on-dark).
