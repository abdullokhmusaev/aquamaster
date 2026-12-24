import { describe, expect, it } from "vitest";

import { parseContactPhones } from "~/lib/contact-phones";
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
    const phones = [
      { name: "Abraham", e164: "+998901234567" },
      { name: "Noah", e164: "+998901234568" },
    ];
    expect(t("uz", phones).welcome).toContain("📱 +998901234567 — Abraham");
    expect(t("uz", phones).welcome).toContain("📱 +998901234568 — Noah");
  });

  it.each(BOT_LOCALES)("%s welcome template links the website", (locale) => {
    expect(t(locale, [], "https://aquamaster.uz/").welcome).toContain(" https://aquamaster.uz\n");
    // local dev URL is not linkable in Telegram → production site
    expect(t(locale, [], "http://localhost:3000").welcome).toContain("https://aquamaster.uz");
    expect(t(locale, [], undefined).welcome).toContain("https://aquamaster.uz");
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

describe("parseContactPhones", () => {
  it("parses Name:+E164 lists separated by , or ;", () => {
    expect(parseContactPhones("Ismoil:+998935858687, Izzatilla : +998998857983;Ali Valiyev:+998901112233")).toEqual([
      { name: "Ismoil", e164: "+998935858687" },
      { name: "Izzatilla", e164: "+998998857983" },
      { name: "Ali Valiyev", e164: "+998901112233" },
    ]);
  });
  it("empty → no phones; malformed → throws", () => {
    expect(parseContactPhones(undefined)).toEqual([]);
    expect(parseContactPhones("  ")).toEqual([]);
    expect(() => parseContactPhones("Ismoil:998935858687")).toThrow();
  });
});
