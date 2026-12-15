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
Status: open · Answer: — · Date: —

### A2 · NextAuth / tRPC from the scaffold
Options: **Keep plumbing, don't use in MVP (Recommended)** · Remove NextAuth now · Remove both.
Why: tRPC will serve the future Mini App/mobile; auth will serve a future admin.
Status: open · Answer: — · Date: —

### A10 · Upgrade Next.js to the latest major
Options: **No — use scaffold versions for MVP (Recommended)** · Yes, upgrade now.
Status: open · Answer: — · Date: —

### A11 · Test runner
Options: **Vitest for pure functions only (phone, payloads) (Recommended)** · No tests in MVP.
Status: open · Answer: — · Date: —

## M1 — Data layer

### A4 · Potential clients vs clients storage
Options: **One `customers` table with `stage` = potential | client (Recommended)** ·
Two tables `potential_clients` + `clients` (rows moved on conversion).
Why recommended: moving rows changes ids and breaks history (start events, future broadcasts);
"clients" is just a filter. A `client_profiles` 1:1 table can hold client-only data later.
Status: open · Answer: — · Date: —

## M2 — Telegram bot

### A5 · Where the bot runs
Options: **Webhook route inside the Next.js app (Recommended)** · Separate Node process (long polling) on a VPS.
Status: open · Answer: — · Date: —

### B1 · Real contact data
Ask: real phone numbers and the name for each (template shows `+998901234567` twice as placeholders).
Status: open · Answer: — · Date: —

### B2 · Bot username and links
Ask: bot username (created in @BotFather? separate dev bot?), Instagram URL. Channel = t.me/AquaMaster_01.
Status: open · Answer: — · Date: —

### B3 · Bot texts
Ask to approve or edit: phone prompt, thank-you, "later" text, bot description (≤ 512 chars) and
short description (≤ 120 chars). Drafts in `02-telegram-bot.md`.
Status: open · Answer: — · Date: —

### B4 · What staff get notified about
Options: **New person pressed Start + phone shared (Recommended)** · Every /start (including returning) + phone shared · Only phone shared.
Status: open · Answer: — · Date: —

### B5 · Staff group
Ask: is there a staff group already? Who's in it? (Bot will be added; id via `/chatid`.)
Options: **One private group for all staff (Recommended)** · Send to specific staff members' DMs.
Status: open · Answer: — · Date: —

### B6 · Free-text / photo messages from users
Options: **Ack + forward to staff group (Recommended)** · Ack only (staff check nothing) · Ignore.
Note: staff reply back to the user via phone/username in MVP; in-bot reply relay is post-MVP.
Status: open · Answer: — · Date: —

### B7 · Bot language
Options: **Uzbek only for MVP (Recommended)** · Uzbek + Russian by `language_code`.
Status: open · Answer: — · Date: —

## M3 — Website foundation

### B8 · Website languages
Options: **Uzbek + Russian (Recommended)** · Uzbek only · Uzbek + Russian + English.
Status: open · Answer: — · Date: —

### A6 · Locale URLs
Options: **Always prefixed `/uz/…`, `/ru/…`; `/` → `/uz` (Recommended)** · Uzbek without prefix, `/ru/…` for Russian.
Status: open · Answer: — · Date: —

### B12 · Brand assets
Ask: logo file, brand colors/fonts if any. Otherwise Claude proposes an aqua palette for approval.
Status: open · Answer: — · Date: —

## M4 — Pages & media

### B9 · Prices on the site
Options: **"From" prices per service (owner gives numbers) (Recommended)** · No prices — "price depends on aquarium, write to us" · Full price table by tank volume.
Status: open · Answer: — · Date: —

### B10 · Service pages grouping
Options: **7 pages as proposed in `03-website.md` (Recommended)** · Fewer pages (owner picks) · One page per template line (11).
Status: open · Answer: — · Date: —

### B11 · Trust content
Ask: real numbers (years in business, aquariums served, clients), testimonials available? Permission to show Telegram screenshots?
Status: open · Answer: — · Date: —

### B15 · Physical location
Options: **No public address — service-area business (Recommended if no showroom)** · Has a shop/showroom (address + map).
Status: open · Answer: — · Date: —

### B16 · Fish & food sales on the site
Options: **Teaser section "order via Telegram" (Recommended)** · Simple static catalogue with photos (no cart) · Nothing.
Status: open · Answer: — · Date: —

### A7 · Video delivery
Options: **Hero loop self-hosted + other videos as click-to-load YouTube/Telegram-post embeds (Recommended)** ·
Self-host all short clips in /public · Video CDN (Bunny Stream / Mux).
Status: open · Answer: — · Date: —

### A8 · Image storage
Options: **Optimized images committed in `public/media` (Recommended for MVP)** · Object storage + CDN (Cloudflare R2 / S3).
Status: open · Answer: — · Date: —

## M5 — SEO & analytics

### A9 · Analytics
Options: **Yandex Metrica + Google Analytics 4 (Recommended)** · Only one of them · None for now.
Status: open · Answer: — · Date: —

### B14 · Privacy notice page
Options: **Yes, short plain-language page (Recommended)** · No.
Status: open · Answer: — · Date: —

## M6 — Deploy

### A3 · Hosting
Options: **Vercel + Neon/Supabase Postgres in EU (Recommended)** · VPS (Docker) — possibly in Uzbekistan · AWS (SST/OpenNext).
Note: data-law reminder in `01-architecture.md` → owner should confirm with a lawyer.
Status: open · Answer: — · Date: —

### B13 · Domain
Ask: domain name (bought? which registrar? `.uz` requires local registration).
Status: open · Answer: — · Date: —

---

## Decided

(move decided items here or mark them inline — keep answers short)

## Deviations from specs

(e.g. "Next 16 uses `proxy.ts` instead of `middleware.ts` for next-intl — followed current docs")
