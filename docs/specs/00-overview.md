# 00 — Overview, scope, milestones

> **Superseded in part (2026-12-16, decisions A3/A5/A15/A16 in `04-decisions.md`):** no webhook
> route and no Docker/Caddy. The app runs as three separate processes — **web** (Next.js,
> aquamaster.uz), **api** (Node HTTP, api.aquamaster.uz: `/health`, `/trpc/*`) and **bot**
> (grammY long polling) — built locally with `pnpm bundle` and copied to the VPS. See
> `docs/deploy.md`. Webhook/Vercel/Docker passages below are kept for history.

## The business

**AQUA MASTER** (Uzbek: "Akvarium xizmatlari") — aquarium specialists in Uzbekistan.
- Main revenue: aquarium cleaning, mostly at clients' homes and offices.
- Also: selling fish and fish food, fish care, disease consulting, water change and water testing,
  filter/pump/lighting setup, aquascaping/decoration, plants.
- Coverage: Tashkent city + all regions (viloyatlar). Available 24/7.
- Today the business lives in a Telegram channel: **t.me/AquaMaster_01**, where they post how they
  clean and beautify aquariums. Contacts: two people (Abraham, Noah).
- Audience mostly uses Telegram and Instagram on Android phones; searches in Uzbek and Russian.

## Product goal

This is a **marketing / trust product, not operations automation.**
1. Show off the work: lots of photos/videos, before/after, the process, the services.
2. Turn interest into contacts: every CTA goes to the Telegram bot, which collects the person's
   Telegram identity and (ideally) phone number so the team can call them.
3. Build a list of potential clients for future marketing messages (broadcasts are post-MVP,
   but the data must support them).

## MVP scope

| Area | In MVP | Not in MVP |
|---|---|---|
| Website | Static pages rendered by Next.js, content in code, uz (+ ru — see decisions), media galleries, before/after, video, links to bot / channel / Instagram, `/book` → bot redirect, basic SEO | CMS, blog, shop, prices calculator, login |
| Telegram bot | `/start` (+ deep-link payload), welcome template, phone request (`request_contact`), save potential client, staff notifications to a staff group, block tracking | Mini App, broadcasts, CRM commands, reply relay, forum topics, multi-step conversations |
| Data | `customers` (+ `start_events`), queried via `db:studio` / SQL | Admin UI, exports, segments |
| Infra | One Next.js deployment (site + bot webhook route) + managed Postgres | Separate bot service, queues, workers |

## Post-MVP roadmap (do not build now — just don't block it)

1. Marketing broadcasts to potential clients (throttled ≤ ~25 msg/s, opt-out button, block handling).
2. Promote potential → client (lifecycle), simple admin/CRM view.
3. Content management (CMS such as Payload) and importing posts from the Telegram channel.
4. Shop: products (fish, food, equipment), first as a website catalogue, then as a Telegram Mini App
   sharing the same UI components.
5. Mobile app (Expo) — at that point migrate to a monorepo (create-t3-turbo style) with shared
   `db`, `core`, `validators`, `ui` packages.

## Milestones

Each milestone: ask the tagged questions in `04-decisions.md` first → implement → run
`typecheck/lint/build` → verify acceptance criteria → summarize + list `TODO(owner)` placeholders.

### M0 — Scaffold audit & setup
- Report installed stack (Next.js version, ORM, NextAuth, tRPC, Tailwind, package manager).
- Ensure local Postgres works (`./start-database.sh` from t3, or Docker, or a Neon dev branch).
- Add env vars (see `01-architecture.md`) to `src/env.js` and `.env.example`.
- Remove the t3 demo "post" example code/UI (keep tRPC/NextAuth plumbing per decisions).
- **Done when:** `pnpm dev` runs, DB connects, typecheck/lint/build pass, demo code gone.

### M1 — Data layer
- Schema: `customers`, `start_events` (see `01-architecture.md`), migrations generated and applied.
- Services in `src/server/services/customers.ts`: `upsertCustomerFromTelegram`, `recordStart`,
  `savePhone`, `markBotBlocked`, `markBotUnblocked`.
- Phone utilities + Zod schemas in `src/lib/phone.ts` (normalize to E.164).
- Unit tests for phone normalization and payload parsing (vitest if no test runner exists — ask).
- **Done when:** migrations apply on a clean DB; services work from a quick script/test.

### M2 — Telegram bot
- Everything in `02-telegram-bot.md`: `/start`, welcome template, phone prompt, contact handling,
  typed phone fallback, "later" button, staff notifications, `my_chat_member` tracking,
  `/chatid` helper, webhook route, long-polling dev script, setup script.
- **Done when:** with the dev bot: `/start w_test` creates a customer + start_event and sends the
  template; sharing contact saves phone and removes the keyboard; staff group receives both
  notifications; blocking the bot sets `bot_blocked_at`; webhook route rejects requests without
  the secret header.

### M3 — Website foundation
- i18n routing (`/uz`, `/ru`), root layout, header (logo, nav, language switch, "Telegram" CTA),
  footer (phones, 24/7, channel, Instagram, bot), sticky mobile CTA button.
- Design tokens in Tailwind (colors, fonts with Latin + Cyrillic support), base components.
- `src/lib/telegram-links.ts` + `/book` redirect route.
- Content files skeleton in `src/content/` with types.
- **Done when:** both locales render, language switch keeps the current path, every CTA produces a
  valid `t.me/<bot>?start=<payload>` link, `/book?src=x` redirects to the bot.

### M4 — Website pages & media
- Pages per `03-website.md`: Home, Services hub + service pages, Gallery (before/after + videos),
  How we work, About, FAQ, Contacts, Privacy.
- Before/after slider, lightbox, video handling per decision A7.
- **Done when:** all pages statically generated for both locales, no layout shift on media,
  placeholders clearly marked where owner content is missing.

### M5 — SEO, analytics, performance
- Metadata per page, OpenGraph, `sitemap.ts` with locale alternates, `robots.ts`, JSON-LD
  (LocalBusiness / Service / FAQPage / BreadcrumbList), search-console verification tags via env,
  analytics per decision A9.
- **Done when:** Lighthouse mobile ≥ 90 performance on Home and Gallery; LCP < 2.5 s on throttled
  4G; JSON-LD validates; sitemap lists both locales.

### M6 — Deploy
- Vercel project + managed Postgres (per decision A3), env vars set, migrations applied,
  `pnpm bot:setup` run against production URL with the production token.
- **Done when:** production `/start` works end to end, a website CTA on a real phone opens the bot
  with the right payload, staff group receives notifications.

## MVP acceptance criteria (summary)

1. 100 % of website CTAs open the bot with a source payload.
2. `/start` always replies with the welcome template within ~1–2 s and records the person.
3. Phone capture works from Android, iOS and Telegram Desktop; the shared contact is verified
   to belong to the sender.
4. Staff see new contacts and phone numbers in the staff group within ~5 s.
5. The owner can find any potential client in the DB by name, username, phone or source.
6. Site is static, fast on mid-range Android, and in Uzbek (+ Russian if decided).

## Owner content checklist (non-code; collect early)

- Real phone numbers + who answers them; bot username; Instagram URL; domain.
- Logo (SVG if possible), brand colors if any.
- 15–30 before/after photo pairs (same angle, same light), 5–10 short vertical videos (10–30 s),
  1 short hero loop (8–15 s, no text overlay), team photos.
- Numbers for the trust strip (years working, aquariums served…) — only real ones.
- 3–10 real testimonials (screenshots from Telegram with permission are fine).
- Price policy: show "from" prices or not.
- Non-code marketing tasks for the owner: Google Business Profile, Yandex Business (Yandex Maps),
  2GIS listing with identical name/phones/hours; pin the bot link in the Telegram channel and
  Instagram bio using tracked payloads (`tgch_pin`, `ig_bio`).
