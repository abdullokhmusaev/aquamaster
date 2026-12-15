import { describe, expect, it } from "vitest";

import {
  buildBotDeepLink,
  buildBotLink,
  buildTelegramPostId,
  buildTelegramUserLink,
  channelHandleFromUrl,
} from "./telegram-links";

describe("buildBotDeepLink", () => {
  it("builds a deep link with the payload", () => {
    expect(buildBotDeepLink("aquamaster_bot", "w_home_hero")).toBe(
      "https://t.me/aquamaster_bot?start=w_home_hero",
    );
  });
  it("strips a leading @", () => {
    expect(buildBotDeepLink("@aquamaster_bot", "ig_bio")).toBe("https://t.me/aquamaster_bot?start=ig_bio");
  });
  it("falls back to w_book for an invalid payload", () => {
    expect(buildBotDeepLink("aquamaster_bot", "bad payload!")).toBe(
      "https://t.me/aquamaster_bot?start=w_book",
    );
  });
  it("throws for an invalid bot username", () => {
    expect(() => buildBotDeepLink("a b", "w_home_hero")).toThrow();
  });
});

describe("other links", () => {
  it("buildBotLink", () => expect(buildBotLink("aquamaster_bot")).toBe("https://t.me/aquamaster_bot"));
  it("buildTelegramUserLink", () => {
    expect(buildTelegramUserLink("alivaliyev")).toBe("https://t.me/alivaliyev");
    expect(buildTelegramUserLink(undefined)).toBeNull();
    expect(buildTelegramUserLink("x")).toBeNull();
  });
  it("channelHandleFromUrl", () => {
    expect(channelHandleFromUrl("https://t.me/AquaMaster_01")).toBe("AquaMaster_01");
    expect(channelHandleFromUrl("https://example.com/x")).toBeNull();
  });
  it("buildTelegramPostId", () => expect(buildTelegramPostId("AquaMaster_01", 123)).toBe("AquaMaster_01/123"));
});
