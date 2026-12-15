import type { Api } from "grammy";

import { formatPhone } from "~/lib/phone";
import { buildTelegramUserLink } from "~/lib/telegram-links";
import type { Person, PhoneSource } from "~/server/services/customers";
import { staffWriteKeyboard } from "./keyboards";
import { staffTexts as s } from "./texts";

// ── Formatting (pure) ────────────────────────────────────────────────────────

const tashkentFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Tashkent",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** "15.12.2026 19:40" in Asia/Tashkent. */
export function formatTashkentTime(date: Date): string {
  return tashkentFormat.format(date).replace(",", "");
}

type PersonLike = Pick<Person, "firstName" | "lastName" | "username">;

/** "👤 Ali Valiyev (@alivaliyev)" */
export function personLine(p: PersonLike): string {
  const name = [p.firstName, p.lastName].filter(Boolean).join(" ") || "—";
  return `👤 ${name}${p.username ? ` (@${p.username})` : ""}`;
}

export function formatStartNotification(
  p: Person,
  payload: string | null,
  isNew: boolean,
  now: Date,
): string {
  const lines = [
    isNew ? s.newPerson : s.returning,
    personLine(p),
    `${s.idLabel} ${p.telegramUserId}`,
  ];
  if (!isNew) lines.push(`${s.stageLabel} ${p.kind === "client" ? s.stageClient : s.stagePotential}`);
  if (p.phone) lines.push(`${s.phoneLabel} ${formatPhone(p.phone)}`);
  lines.push(
    `${s.languageLabel} ${p.languageCode ?? "—"}`,
    `${s.sourceLabel} ${payload ?? s.directSource}`,
    `${s.timeLabel} ${formatTashkentTime(now)}`,
  );
  return lines.join("\n");
}

export interface PhoneNotice {
  /** The number the user just sent. */
  phone: string;
  source: PhoneSource;
  /** Set when a verified phone was kept and `phone` went to notes. */
  verifiedKept?: string;
  /** Name on a contact card that isn't the sender's own. */
  foreignContactName?: string;
}

export function formatPhoneNotification(p: Person, notice: PhoneNotice, now: Date): string {
  const sourceLabel = notice.source === "telegram_contact" ? s.sourceContact : s.sourceTyped;
  const lines = [s.phoneShared, personLine(p), `${s.phoneLabel} ${formatPhone(notice.phone)}  (${sourceLabel})`];
  if (notice.foreignContactName) lines.push(s.foreignContact(notice.foreignContactName));
  if (notice.verifiedKept) lines.push(s.verifiedKept(formatPhone(notice.verifiedKept)));
  lines.push(
    `${s.sourceLabel} ${p.lastStartPayload ?? s.directSource}`,
    `${s.timeLabel} ${formatTashkentTime(now)}`,
  );
  return lines.join("\n");
}

/** One-line header sent before a forwarded user message: "💬 Ali Valiyev (@ali, +998 …)". */
export function formatMessageHeader(p: Person): string {
  const name = [p.firstName, p.lastName].filter(Boolean).join(" ") || "—";
  const details = [p.username ? `@${p.username}` : null, p.phone ? formatPhone(p.phone) : null, `id ${p.telegramUserId}`]
    .filter(Boolean)
    .join(", ");
  return `${s.messageHeader} ${name} (${details})`;
}

// ── Sending ──────────────────────────────────────────────────────────────────

export interface StaffNotifier {
  /** Send a plain-text notification about `person` (with a "💬 Yozish" button if possible). */
  notify(text: string, person?: PersonLike): Promise<void>;
  /** Header + forward (falls back to copy) of a user's message. */
  forward(person: Person, fromChatId: number, messageId: number): Promise<void>;
}

/**
 * Staff notifications never throw: a missing chat id or a Telegram error is logged and ignored,
 * so the user-facing flow always completes.
 */
export function createStaffNotifier(api: Api, staffChatId: string | undefined): StaffNotifier {
  const warnMissing = () =>
    console.warn("[bot] TELEGRAM_STAFF_CHAT_ID is not set — staff notification skipped");

  return {
    async notify(text, person) {
      if (!staffChatId) return warnMissing();
      try {
        const keyboard = staffWriteKeyboard(buildTelegramUserLink(person?.username), s.writeButton);
        await api.sendMessage(staffChatId, text, {
          reply_markup: keyboard,
          link_preview_options: { is_disabled: true },
        });
      } catch (err) {
        console.error("[bot] staff notification failed:", err);
      }
    },
    async forward(person, fromChatId, messageId) {
      if (!staffChatId) return warnMissing();
      try {
        await api.sendMessage(staffChatId, formatMessageHeader(person), {
          reply_markup: staffWriteKeyboard(buildTelegramUserLink(person.username), s.writeButton),
        });
        try {
          await api.forwardMessage(staffChatId, fromChatId, messageId);
        } catch {
          await api.copyMessage(staffChatId, fromChatId, messageId);
        }
      } catch (err) {
        console.error("[bot] forwarding user message to staff failed:", err);
      }
    },
  };
}
