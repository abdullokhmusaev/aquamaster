import { describe, expect, it } from "vitest";

import { buildWebsitePayload, parseStartPayload } from "./start-payload";

describe("parseStartPayload", () => {
  it.each(["w_home_hero", "tgch_pin", "ig_bio", "qr_flyer-01", "w_svc-aquarium-cleaning_bottom", "a".repeat(64)])(
    "accepts %j",
    (raw) => expect(parseStartPayload(raw)).toBe(raw),
  );

  it("trims whitespace", () => {
    expect(parseStartPayload("  w_home_hero ")).toBe("w_home_hero");
  });

  it.each([null, undefined, "", "   ", "a".repeat(65), "w home", "w_home!", "привет", "+998901234567"])(
    "rejects %j → null",
    (raw) => expect(parseStartPayload(raw)).toBeNull(),
  );
});

describe("buildWebsitePayload", () => {
  it("builds w_<page>_<cta>", () => {
    expect(buildWebsitePayload("home", "hero")).toBe("w_home_hero");
    expect(buildWebsitePayload("svc-aquarium-cleaning", "bottom")).toBe("w_svc-aquarium-cleaning_bottom");
  });

  it("sanitizes segments", () => {
    expect(buildWebsitePayload("How We Work", "Sticky CTA")).toBe("w_how-we-work_sticky-cta");
  });

  it("throws when the result exceeds 64 chars", () => {
    expect(() => buildWebsitePayload("x".repeat(60), "hero")).toThrow();
  });
});
