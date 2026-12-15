import { describe, expect, it } from "vitest";

import {
  formatPhone,
  looksLikePhoneAttempt,
  normalizeContactPhone,
  normalizeTypedUzPhone,
} from "./phone";

describe("normalizeContactPhone", () => {
  it.each([
    ["998901234567", "+998901234567"],
    ["+998901234567", "+998901234567"],
    ["+7 (912) 345-67-89", "+79123456789"],
    ["14155552671", "+14155552671"],
  ])("%s → %s", (raw, expected) => {
    expect(normalizeContactPhone(raw)).toBe(expected);
  });

  it.each(["", "123", "+0123456789", "1234567890123456"])("rejects %j", (raw) => {
    expect(normalizeContactPhone(raw)).toBeNull();
  });
});

describe("normalizeTypedUzPhone", () => {
  it.each([
    ["+998901234567", "+998901234567"],
    ["998901234567", "+998901234567"],
    ["901234567", "+998901234567"],
    ["90 123 45 67", "+998901234567"],
    ["+998 (90) 123-45-67", "+998901234567"],
    ["  +998 90 123 45 67  ", "+998901234567"],
    ["33 123 45 67", "+998331234567"],
    ["90.123.45.67", "+998901234567"],
  ])("%j → %s", (raw, expected) => {
    expect(normalizeTypedUzPhone(raw)).toBe(expected);
  });

  it.each([
    "",
    "12345678", // 8 digits
    "1234567890", // 10 digits
    "+7 912 345 67 89", // other country
    "+99890123456", // too short
    "+9989012345678", // too long
    "8 90 123 45 67", // old trunk prefix
    "hello",
  ])("rejects %j", (raw) => {
    expect(normalizeTypedUzPhone(raw)).toBeNull();
  });
});

describe("looksLikePhoneAttempt", () => {
  it.each(["90 123 45 67", "+998 (90) 123-45-67", "1234567", "901234567", "90.123.45.67"])(
    "%j is a phone attempt",
    (text) => expect(looksLikePhoneAttempt(text)).toBe(true),
  );

  it.each([
    "hello",
    "123456", // only 6 digits
    "Salom, akvariumni tozalash kerak",
    "call me 901234567 please", // too many letters
    "", // empty
  ])("%j is not a phone attempt", (text) => expect(looksLikePhoneAttempt(text)).toBe(false));
});

describe("formatPhone", () => {
  it("formats Uzbek numbers", () => {
    expect(formatPhone("+998901234567")).toBe("+998 90 123 45 67");
  });
  it("leaves other numbers unchanged", () => {
    expect(formatPhone("+79123456789")).toBe("+79123456789");
  });
});
