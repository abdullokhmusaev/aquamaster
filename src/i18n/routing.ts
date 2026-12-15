import { defineRouting } from "next-intl/routing";

/** Decisions B8 + A6: Uzbek (default) and Russian, always prefixed: /uz/…, /ru/…; "/" → "/uz". */
export const routing = defineRouting({
  locales: ["uz", "ru"],
  defaultLocale: "uz",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];
