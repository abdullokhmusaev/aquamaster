import type { MetadataRoute } from "next";

import { SERVICES } from "~/content/services";
import { routing } from "~/i18n/routing";
import { ROUTES, servicePath } from "~/lib/routes";
import { siteUrl } from "~/lib/site-links";

/** Every page in both locales, each with its hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; priority: number }[] = [
    { path: ROUTES.home, priority: 1 },
    { path: ROUTES.services, priority: 0.9 },
    ...SERVICES.map((s) => ({ path: servicePath(s.slug), priority: s.slug === "aquarium-cleaning" ? 0.9 : 0.8 })),
    { path: ROUTES.gallery, priority: 0.8 },
    { path: ROUTES.process, priority: 0.6 },
    { path: ROUTES.about, priority: 0.6 },
    { path: ROUTES.faq, priority: 0.6 },
    { path: ROUTES.contacts, priority: 0.7 },
    { path: ROUTES.privacy, priority: 0.2 },
  ];
  const lastModified = new Date();
  return paths.flatMap(({ path, priority }) =>
    routing.locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      lastModified,
      priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, `${siteUrl}/${l}${path}`])),
      },
    })),
  );
}
