import { describe, expect, it } from "vitest";

import type { Person } from "~/server/services/customers";
import { formatPhoneNotification, formatStartNotification, formatTashkentTime } from "./notify-staff";

const person = {
  kind: "potential",
  id: 1,
  telegramUserId: 123456789,
  firstName: "Ali",
  lastName: "Valiyev",
  username: "alivaliyev",
  languageCode: "uz",
  phone: null,
  lastStartPayload: "w_svc-cleaning_hero",
} as Person;

// 15.12.2026 14:40 UTC = 19:40 in Tashkent (UTC+5)
const now = new Date("2026-12-15T14:40:00Z");

describe("staff notifications", () => {
  it("formats Tashkent time", () => expect(formatTashkentTime(now)).toBe("15.12.2026 19:40"));

  it("new person", () => {
    expect(formatStartNotification(person, "w_home_hero", true, now)).toBe(
      [
        "🆕 Yangi potensial mijoz",
        "👤 Ali Valiyev (@alivaliyev)",
        "🆔 123456789",
        "🌐 Til: uz",
        "🔗 Manba: w_home_hero",
        "🕒 15.12.2026 19:40",
      ].join("\n"),
    );
  });

  it("returning person shows stage and phone", () => {
    const text = formatStartNotification({ ...person, phone: "+998901234567" }, null, false, now);
    expect(text).toContain("🔁 Qayta /start");
    expect(text).toContain("🏷 Holat: potensial mijoz");
    expect(text).toContain("📱 +998 90 123 45 67");
    expect(text).toContain("🔗 Manba: to‘g‘ridan-to‘g‘ri");
  });

  it("phone shared", () => {
    expect(
      formatPhoneNotification(person, { phone: "+998901234567", source: "telegram_contact" }, now),
    ).toBe(
      [
        "📞 Raqam qoldirildi — qo‘ng‘iroq qiling!",
        "👤 Ali Valiyev (@alivaliyev)",
        "📱 +998 90 123 45 67  (Telegram kontakt ✅)",
        "🔗 Manba: w_svc-cleaning_hero",
        "🕒 15.12.2026 19:40",
      ].join("\n"),
    );
  });
});
