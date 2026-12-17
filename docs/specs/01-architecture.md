# 01 — Architecture

> **Superseded in part (2026-12-16, decisions A3/A5/A15/A16 in `04-decisions.md`):** no webhook
> route and no Docker/Caddy. The app runs as three separate processes — **web** (Next.js,
> aquamaster.uz), **api** (Node HTTP, api.aquamaster.uz: `/health`, `/trpc/*`) and **bot**
> (grammY long polling) — built locally with `pnpm bundle` and copied to the VPS. See
> `docs/deploy.md`. Webhook/Vercel/Docker passages below are kept for history.

## Shape

One Next.js app (create-t3-app) contains both the marketing site and the bot's webhook endpoint.
One Postgres database. No separate services.

```
Visitor ──▶ Next.js static pages (CDN) ──"Book / Telegram" CTA──▶ t.me/<bot>?start=<payload>
                                                                         │
Telegram ──POST + X-Telegram-Bot-Api-Secret-Token──▶ /api/telegram/webhook (Node runtime)
                                                                         │
                                                    src/server/bot (grammY handlers)
                                                                         │
                                                    src/server/services (business logic)
                                                                         │
                                                                   Postgres (Drizzle)
                                                                         │
                                         bot.api.sendMessage ──▶ Staff group chat (notifications)
```

Local development: the same bot runs with long polling via `pnpm bot:dev` using a **dev bot token**
(never point the dev script at the production bot — `bot.start()` deletes the webhook).

## Directory layout (target, on top of the t3 scaffold)

```
src/
├─ app/
│  ├─ [locale]/                       # marketing site (uz | ru)
│  │  ├─ layout.tsx
│  │  ├─ page.tsx                     # Home
│  │  ├─ services/page.tsx
│  │  ├─ services/[slug]/page.tsx
│  │  ├─ gallery/page.tsx
│  │  ├─ how-we-work/page.tsx
│  │  ├─ about/page.tsx
│  │  ├─ faq/page.tsx
│  │  ├─ contacts/page.tsx
│  │  └─ privacy/page.tsx
│  ├─ book/route.ts                   # 307 → bot deep link (?src=…)
│  ├─ api/telegram/webhook/route.ts   # grammY webhook
│  ├─ sitemap.ts
│  └─ robots.ts
├─ components/
│  ├─ ui/                             # primitives (Button, Container, Section…)
│  └─ site/                           # Header, Footer, Hero, BeforeAfter, Gallery, VideoCard,
│                                     # ServiceCard, ProcessSteps, FaqList, CtaBanner, StickyCta…
├─ content/                           # localized site content as typed TS (no CMS)
│  ├─ types.ts  site.ts  services.ts  gallery.ts  faq.ts  testimonials.ts  process.ts  regions.ts
├─ i18n/                              # next-intl config (routing, request)
├─ lib/
│  ├─ telegram-links.ts               # deep-link + channel/instagram URL builders
│  ├─ phone.ts                        # normalize/validate phones (Zod)
│  └─ start-payload.ts                # payload build/parse/validate
├─ server/
│  ├─ db/  (schema.ts, index.ts)      # from scaffold
│  ├─ services/customers.ts           # business logic (pure-ish, db injected)
│  └─ bot/
│     ├─ index.ts                     # creates Bot, registers handlers, bot.catch
│     ├─ handlers/start.ts  contact.ts  text.ts  member.ts  staff.ts
│     ├─ keyboards.ts
│     ├─ texts.ts                     # all bot copy (uz; ru later)
│     └─ notify-staff.ts
├─ env.js
messages/uz.json, messages/ru.json    # UI chrome strings
public/media/…                        # optimized images, hero loop (per decisions A7/A8)
scripts/bot-dev.ts                    # long polling (dev)
scripts/bot-setup.ts                  # setWebhook, setMyCommands, setMyDescription…
```

If the scaffold has tRPC: keep the plumbing (future Mini App/mobile will use it) but don't add
routers for the MVP — pages read `src/content` directly and the bot calls services directly.

## Data model (MVP)

Decision A4 decides between this (recommended) and two physical tables. Recommended:
**one `customers` table with a `stage` column.** "Potential clients" = `stage = 'potential'`,
"clients" = `stage = 'client'`. Moving rows between tables would change ids and break history
(start events, future messages/broadcast deliveries). A 1:1 `client_profiles` table can be added
later for client-only data (address, aquariums, notes).

Sketch in Drizzle (adapt to the scaffold's `createTable` prefix/style):

```ts
export const customerStage = pgEnum("customer_stage", ["potential", "client"]);
export const phoneSource   = pgEnum("phone_source", ["telegram_contact", "typed"]);

export const customers = createTable("customer", (d) => ({
  id:               d.integer().primaryKey().generatedByDefaultAsIdentity(),
  telegramUserId:   d.bigint({ mode: "number" }).notNull().unique(),
  username:         d.varchar({ length: 64 }),
  firstName:        d.varchar({ length: 128 }),
  lastName:         d.varchar({ length: 128 }),
  languageCode:     d.varchar({ length: 16 }),
  isPremium:        d.boolean(),
  phone:            d.varchar({ length: 20 }),            // E.164, e.g. +998901234567
  phoneSource:      phoneSource(),
  phoneSharedAt:    d.timestamp({ withTimezone: true }),
  stage:            customerStage().notNull().default("potential"),
  becameClientAt:   d.timestamp({ withTimezone: true }),
  firstStartPayload:d.varchar({ length: 64 }),
  lastStartPayload: d.varchar({ length: 64 }),
  lastStartAt:      d.timestamp({ withTimezone: true }),
  marketingOptIn:   d.boolean().notNull().default(true),  // for future broadcasts
  botBlockedAt:     d.timestamp({ withTimezone: true }),  // set on my_chat_member "kicked"
  notes:            d.text(),                              // owner can edit in db:studio
  createdAt:        d.timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt:        d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
}), (t) => [index("customer_phone_idx").on(t.phone), index("customer_stage_idx").on(t.stage)]);

export const startEvents = createTable("start_event", (d) => ({
  id:         d.integer().primaryKey().generatedByDefaultAsIdentity(),
  customerId: d.integer().notNull().references(() => customers.id, { onDelete: "cascade" }),
  payload:    d.varchar({ length: 64 }),                  // null for plain /start
  createdAt:  d.timestamp({ withTimezone: true }).notNull().defaultNow(),
}));
```

Notes
- Upsert on `telegram_user_id` makes `/start` idempotent (Telegram may redeliver an update).
- Profile fields (username, names, language) are refreshed on every interaction.
- Never overwrite a `telegram_contact` phone with a `typed` one without keeping the verified one
  (if they differ, keep the verified one and append the typed one to `notes`).
- If decision A4 chooses two tables, still keep `start_events` keyed to a stable person id.

## Services (src/server/services/customers.ts)

```ts
upsertCustomerFromTelegram(db, from: TgUser): Promise<{ customer; isNew: boolean }>
recordStart(db, customerId, payload: string | null): Promise<void>   // + update first/last payload
savePhone(db, customerId, phoneE164, source): Promise<{ changed: boolean }>
markBotBlocked(db, telegramUserId): Promise<void>
markBotUnblocked(db, telegramUserId): Promise<void>
```

Services don't know about grammY — they take plain objects. Bot handlers map `ctx.from` → `TgUser`.

## Deep-link payloads

Format: `^[A-Za-z0-9_-]{1,64}$` (Telegram's limit). Scheme:
- `w_<page>_<cta>` — website, e.g. `w_home_hero`, `w_svc-cleaning_bottom`, `w_gallery_sticky`
- `tgch_<tag>` — Telegram channel (e.g. `tgch_pin`, `tgch_post123`)
- `ig_<tag>` — Instagram (e.g. `ig_bio`, `ig_story`)
- `qr_<tag>` — printed QR codes / flyers
Never put personal data in a payload. Invalid payloads are stored as `null` (and logged).

## Environment variables

Server:
- `DATABASE_URL`
- `TELEGRAM_BOT_TOKEN` — dev token locally, prod token in Vercel
- `TELEGRAM_WEBHOOK_SECRET` — random 32+ chars, `[A-Za-z0-9_-]`
- `TELEGRAM_STAFF_CHAT_ID` — staff group id (negative number, e.g. `-100…`); optional until M2 setup

Client (`NEXT_PUBLIC_*`):
- `NEXT_PUBLIC_SITE_URL` — e.g. `https://aquamaster.uz`
- `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` — without `@`
- `NEXT_PUBLIC_TELEGRAM_CHANNEL_URL` — `https://t.me/AquaMaster_01`
- `NEXT_PUBLIC_INSTAGRAM_URL`
- Optional (M5): `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_YANDEX_METRICA_ID`,
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_YANDEX_VERIFICATION`

## Deployment (default — decision A3)

- **Vercel** for the Next.js app (static pages on CDN; webhook route as a Node function).
  Set the function region close to the DB (e.g. `fra1` with an EU Postgres).
- **Managed Postgres**: Neon or Supabase, EU region, use the pooled connection string.
- After deploy: `pnpm db:migrate` against prod, then `pnpm bot:setup` with prod env
  (`NEXT_PUBLIC_SITE_URL` + prod token) to register the webhook.
- Keep it portable: nothing Vercel-specific in app code, so the app can also run as a Node/Docker
  container on a VPS (e.g. a Uzbek host) if needed.
- Legal note for the owner (not legal advice): Uzbekistan's law ZRU-1125 (in force 27 Mar 2026)
  narrowed mandatory in-country storage to biometric/genetic/telecom-subscriber data; storing names,
  phones and Telegram ids abroad requires meeting one of the law's cross-border conditions. Owner
  should confirm with a local lawyer; a VPS in Uzbekistan removes the question.

## Future path (keep these doors open)

- **Broadcasts:** `marketing_opt_in` + `bot_blocked_at` already exist; later add `broadcasts` and
  `broadcast_deliveries (broadcast_id, customer_id) PK`, a throttled sender (≤ ~25 msg/s, honor
  429 `retry_after` via `@grammyjs/auto-retry`), an opt-out button on every marketing message.
- **Lifecycle/CRM:** add `client_profiles`, `contact_requests`, an admin view.
- **CMS:** move `src/content/*` into a CMS (e.g. Payload) — content types are already shaped as
  collections.
- **Mini App shop:** pages under `/tma/*` reusing `src/components`, validate Telegram `initData`
  server-side.
- **Mobile / monorepo:** when Expo arrives, migrate to a create-t3-turbo-style monorepo:
  `src/server/db` → `packages/db`, `src/server/services` → `packages/core`, `src/lib` →
  `packages/validators` / `packages/telegram`, `src/components/ui` → `packages/ui`,
  `src/server/bot` → `apps/bot`.
