import type { Metadata } from "next";

import { routing, type AppLocale } from "~/i18n/routing";
import { siteUrl } from "./site-links";

/**
 * Per-page metadata: title, description, canonical, hreflang alternates (uz/ru + x-default),
 * OpenGraph. `path` is the route path without locale, e.g. "/services".
 */
export function pageMetadata(locale: AppLocale, path: string, title: string | null, description: string): Metadata {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `${siteUrl}/${l}${path}`]));
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: `${siteUrl}/${locale}${path}`,
      languages: { ...languages, "x-default": `${siteUrl}/${routing.defaultLocale}${path}` },
    },
    openGraph: {
      type: "website",
      siteName: "AQUA MASTER",
      locale: locale === "uz" ? "uz_UZ" : "ru_RU",
      url: `${siteUrl}/${locale}${path}`,
      // A page-level `openGraph` replaces the inherited one, so reference the default image
      // (src/app/[locale]/opengraph-image.tsx) explicitly.
      images: [{ url: `${siteUrl}/${locale}/opengraph-image`, width: 1200, height: 630, alt: "AQUA MASTER" }],
      ...(title ? { title } : {}),
      description,
    },
  };
}
