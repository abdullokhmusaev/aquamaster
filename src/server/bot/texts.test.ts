import { describe, expect, it } from "vitest";

import { BOT_LOCALES, LATER_BUTTON_LABELS, pickLocale, t } from "./texts";

describe("bot texts", () => {
  it.each(BOT_LOCALES)("%s fits Telegram limits", (locale) => {
    const tx = t(locale);
    expect(tx.shortDescription.length).toBeLessThanOrEqual(120);
    expect(tx.description.length).toBeLessThanOrEqual(512);
    expect(tx.welcome.length).toBeLessThanOrEqual(4096);
  });

  it("uses the owner's apostrophe (U+2018) in Uzbek, never ' or ʻ", () => {
    const uz = JSON.stringify(t("uz"));
    expect(uz).not.toMatch(/[oOgG]['ʻ`’]/);
    expect(uz).toContain("bo‘yicha");
  });

  it("welcome template lists every phone", () => {
    expect(t("uz").welcome).toContain("📱 +998901234567 — Abraham");
    expect(t("uz").welcome).toContain("📱 +998901234567 — Noah");
  });

  it("pickLocale", () => {
    expect(pickLocale("ru")).toBe("ru");
    expect(pickLocale("uk")).toBe("ru");
    expect(pickLocale("uz")).toBe("uz");
    expect(pickLocale("en")).toBe("uz");
    expect(pickLocale(undefined)).toBe("uz");
  });

  it("recognises 'later' in every locale", () => {
    expect(LATER_BUTTON_LABELS.has("Keyinroq")).toBe(true);
    expect(LATER_BUTTON_LABELS.has("Позже")).toBe(true);
  });
});
