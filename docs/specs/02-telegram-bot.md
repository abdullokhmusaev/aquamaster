# 02 — Telegram bot (MVP)

> **Superseded in part (2026-12-16, decisions A3/A5/A15/A16 in `04-decisions.md`):** no webhook
> route and no Docker/Caddy. The app runs as three separate processes — **web** (Next.js,
> aquamaster.uz), **api** (Node HTTP, api.aquamaster.uz: `/health`, `/trpc/*`) and **bot**
> (grammY long polling) — built locally with `pnpm bundle` and copied to the VPS. See
> `docs/deploy.md`. Webhook/Vercel/Docker passages below are kept for history.
>
> **Update 2026-12-20 (A5):** the bot process now receives updates by **webhook** on its own port
> (`bot.aquamaster.uz/telegram/webhook` → `127.0.0.1:4001`, plus `GET /health`); long polling is
> only used locally when `TELEGRAM_WEBHOOK_URL` is empty. Still no route inside Next.js.

Library: **grammY** (TypeScript-first, serverless-friendly). Add `grammy` only; no plugins are
needed for the MVP (no sessions, no conversations — the flow is stateless).

## Conversation flow

```
User taps Start (plain or via t.me/<bot>?start=<payload>)
  │
  ├─ upsert customer by telegram_user_id (refresh username/names/language)
  ├─ insert start_event(payload)
  ├─ if new customer → notify staff "🆕 new potential client"
  │
  ├─ message 1: WELCOME TEMPLATE (plain text) + inline URL buttons
  └─ message 2: PHONE PROMPT + reply keyboard [📱 Raqamni yuborish] [Keyinroq]
        │
        ├─ user taps 📱 → message:contact
        │     ├─ contact.user_id === from.id → save phone (source telegram_contact)
        │     └─ otherwise → treat as typed number (someone else's card), still save & flag in notes
        │     → remove keyboard, send THANK YOU, notify staff "📞 phone shared"
        │
        ├─ user types a number → if valid Uzbek number → same as above (source typed)
        │
        ├─ user taps "Keyinroq" → remove keyboard, send LATER text
        │
        └─ any other text / photo / video → ack + (decision B6) forward to staff group
```

If the customer already has a phone when they press `/start` again: still send the welcome
template, but skip the phone prompt (send nothing else). Staff are notified about a returning
`/start` only if decision B4 says so.

## Texts (Uzbek; store in `src/server/bot/texts.ts`)

### Welcome template — send exactly as the owner provided (plain text)

Phone numbers here are placeholders — replace with real ones from decision B1 and keep them in one
place (`src/content/site.ts` → reused by the bot) so site and bot never disagree.

```
✨ AQUA MASTER — AKVARIUM XIZMATLARI ✨

🐟 BIZNING XIZMATLARIMIZ:

🔹 Barcha turdagi baliqlarni sotish
🔹 Baliqlar uchun sifatli ozuqalar sotish
🔹 Akvariumlarni tozalash
🔹 Baliqlarni parvarish qilish
🔹 Baliqlar kasalliklari bo‘yicha maslahat
🔹 Akvariumlarni bezatish va dizayn qilish
🔹 Suvni almashtirish va sifatini tekshirish
🔹 Filtr, nasos va yoritish uskunalarini sozlash
🔹 Akvarium o‘simliklari va dekoratsiyalari
🔹 Baliqlarni oziqlantirish bo‘yicha maslahat
🔹 Uy va ofislarga borib xizmat ko‘rsatish

🐠 BARCHA TURDAGI BALIQLAR SOTILADI!

🚗 TOSHKENT SHAHRI VA BARCHA VILOYATLARGA XIZMAT!

🕒 24/7 — 24 SOAT, 7 KUN XIZMATINGIZDAMIZ!

💎 Akvariumingiz biz bilan doimo toza va chiroyli!

📞 MUROJAAT UCHUN:
📱 +998901234567 — Abraham
📱 +998901234567 — Noah
🌊 AQUA MASTER — SOG‘LOM BALIQ, GO‘ZAL AKVARIUM! 🐠
```

Inline keyboard under the welcome message (URL buttons only, 2 per row):
- `🌐 Veb-sayt` → `${SITE_URL}/uz?utm_source=telegram_bot`
- `📸 Ishlarimiz` → `${SITE_URL}/uz/gallery`
- `📢 Telegram kanal` → channel URL
- `📷 Instagram` → Instagram URL

(Hide a button if its URL env var isn't set yet, e.g. before the site is deployed.)

### Phone prompt (DRAFT — confirm wording in decision B3)

```
📞 Biz siz bilan o‘zimiz bog‘lanamiz!
Telefon raqamingizni qoldiring — pastdagi «📱 Raqamni yuborish» tugmasini bosing yoki raqamni yozib yuboring.

🔒 Raqamingiz faqat siz bilan bog‘lanish uchun ishlatiladi.
```

Reply keyboard: `📱 Raqamni yuborish` (`request_contact`), `Keyinroq`; `resize_keyboard: true`,
`one_time_keyboard: true`, `input_field_placeholder: "+998 90 123 45 67"`.

### Thank you (after phone)

```
✅ Rahmat! Raqamingiz qabul qilindi.
Mutaxassisimiz tez orada siz bilan bog‘lanadi. Biz 24/7 ishlaymiz 🐠
```
(with `reply_markup: { remove_keyboard: true }`)

### Later

```
Yaxshi! Istalgan vaqtda /start buyrug‘ini bosib raqamingizni qoldirishingiz mumkin.
Savollaringiz bo‘lsa, shu yerga yozing 👇
```
(with `remove_keyboard: true`)

### Invalid typed number

```
Raqam noto‘g‘ri ko‘rinadi 🤔 Iltimos, +998 XX XXX XX XX formatida yozing yoki «📱 Raqamni yuborish» tugmasini bosing.
```

### Ack for any other message (decision B6)

```
Rahmat! Xabaringiz mutaxassislarimizga yetkazildi, tez orada javob beramiz 🐠
```

## Phone handling (`src/lib/phone.ts`)

- From `request_contact`: Telegram's `phone_number` may come without `+`. Normalize to E.164
  (`+` + digits). Accept any country (contacts are verified by Telegram).
- Typed: strip spaces, dashes, parentheses. Accept `+998XXXXXXXXX`, `998XXXXXXXXX`, or 9 local digits
  `XXXXXXXXX` (→ prefix `+998`). Reject everything else. Don't hard-code operator codes.
- Only treat a text message as a phone attempt if it's mostly digits (≥ 7 digits, ≤ 3 non-digit
  non-space chars); otherwise it's a normal message (B6).
- Unit-test the normalizer.

## Staff side

A private Telegram **group** ("AQUA MASTER — Staff"), with the bot added as a member. Its id is in
`TELEGRAM_STAFF_CHAT_ID`. If the env var is unset, skip notifications (log a warning) — never crash.

Helper command `/chatid`: works in groups only; replies with `ctx.chat.id`. Used once during setup.
Ignore all other commands/messages inside groups.

Notification formats (plain text). Time in Asia/Tashkent.

```
🆕 Yangi potensial mijoz
👤 Ali Valiyev (@alivaliyev)
🆔 123456789
🌐 Til: uz
🔗 Manba: w_home_hero
🕒 15.12.2026 19:40
```

```
📞 Raqam qoldirildi — qo‘ng‘iroq qiling!
👤 Ali Valiyev (@alivaliyev)
📱 +998 90 123 45 67  (Telegram kontakt ✅ | qo‘lda yozilgan ✍️)
🔗 Manba: w_svc-cleaning_hero
🕒 15.12.2026 19:41
```

Inline button on both, if the user has a username: `💬 Yozish` → `https://t.me/<username>`.
Forwarded user messages (B6): first send a one-line header (`💬 Ali Valiyev (@alivaliyev, +998…)`),
then `forwardMessage` (or `copyMessage` if the user's privacy hides the forward origin).

## Block tracking

Handle `my_chat_member` in private chats:
- `new_chat_member.status === "kicked"` → `markBotBlocked`
- `"member"` after being kicked → `markBotUnblocked`
Also, if any `sendMessage` to a user fails with 403, mark blocked.

## Commands / bot profile (`scripts/bot-setup.ts`)

- `setWebhook({ url: SITE_URL + "/api/telegram/webhook", secret_token, allowed_updates:
  ["message", "callback_query", "my_chat_member"] })`
- `setMyCommands([{ command: "start", description: "Boshlash" }])`
- `setMyShortDescription` (≤ 120 chars) and `setMyDescription` (≤ 512 chars — shown in the empty
  chat before the user taps Start): draft from the template, confirm with owner (B3).
- Print `getWebhookInfo()` at the end.

## Webhook route (`src/app/api/telegram/webhook/route.ts`)

```ts
import { webhookCallback } from "grammy";
import { bot } from "~/server/bot";
import { env } from "~/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handle = webhookCallback(bot, "std/http", { secretToken: env.TELEGRAM_WEBHOOK_SECRET });
export async function POST(req: Request) { return handle(req); }
```

- grammY checks the `X-Telegram-Bot-Api-Secret-Token` header; requests without it get 401.
- Handlers must be fast (DB upsert + 2–3 API calls). No long work in the request — Telegram
  re-sends updates that aren't answered in time, which causes duplicates.
- `bot.catch()` logs errors so one failing update never stops the bot; services are idempotent.
- Make sure modules imported by the bot don't `import "server-only"` in a way that breaks
  `scripts/bot-dev.ts` (run with `tsx`, which reads tsconfig paths).

## Dev script (`scripts/bot-dev.ts`)

Loads env, `await bot.start({ onStart: (me) => console.log(\`@${me.username} polling\`) })`.
Use the **dev bot token** only.

## Manual test checklist (M2)

- [ ] `/start` in a fresh account → template + phone prompt; DB row with `stage=potential`
- [ ] `t.me/<devbot>?start=w_home_hero` → `start_events.payload = w_home_hero`, first/last payload set
- [ ] Share contact (Android, iOS, Desktop) → phone saved E.164, keyboard removed, staff notified
- [ ] Send someone else's contact card → saved as typed + note, staff notified with ✍️
- [ ] Type `90 123 45 67` → normalized `+998901234567`
- [ ] Type `hello` → ack (+ forwarded if B6)
- [ ] Tap "Keyinroq" → keyboard removed
- [ ] `/start` again after phone saved → only template, no prompt
- [ ] Block bot → `bot_blocked_at` set; unblock → cleared
- [ ] `curl -X POST <url>/api/telegram/webhook` without secret → 401
