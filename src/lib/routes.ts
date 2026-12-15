// Site routes (without the locale prefix) and their deep-link page ids (`w_<page>_<cta>`).
import type { AppLocale } from "~/i18n/routing";

export const ROUTES = {
  home: "",
  services: "/services",
  gallery: "/gallery",
  process: "/how-we-work",
  about: "/about",
  faq: "/faq",
  contacts: "/contacts",
  privacy: "/privacy",
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Main navigation order (header + footer). */
export const NAV_KEYS = ["services", "gallery", "process", "about", "faq", "contacts"] as const satisfies RouteKey[];

export function servicePath(slug: string): string {
  return `${ROUTES.services}/${slug}`;
}

/** "/uz/services" — `path` is a route path like ROUTES.services or servicePath(slug). */
export function localeHref(locale: AppLocale, path: string): string {
  return `/${locale}${path}`;
}
