// JSON-LD builders (schema.org). Only real facts: placeholder phones and unanswered FAQs are left out.
import { PHONES, BRAND_NAME } from "~/content/site";
import { REGIONS } from "~/content/regions";
import type { FaqItem, Locale, Service } from "~/content/types";
import { channelUrl, instagramUrl, siteUrl } from "./site-links";

type Ld = Record<string, unknown>;

export function localBusinessLd(locale: Locale): Ld {
  const phones = PHONES.filter((p) => !p.placeholder).map((p) => p.e164);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    name: BRAND_NAME,
    url: `${siteUrl}/${locale}`,
    ...(phones.length > 0 ? { telephone: phones } : {}),
    openingHours: "Mo-Su 00:00-23:59",
    areaServed: REGIONS.map((r) => ({ "@type": "AdministrativeArea", name: r.name[locale] })),
    sameAs: [channelUrl, ...(instagramUrl ? [instagramUrl] : [])],
    // No street address: service-area business (decision B15).
  };
}

export function serviceLd(service: Service, locale: Locale, url: string): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title[locale],
    description: service.seo.description[locale],
    url,
    provider: { "@id": `${siteUrl}/#business`, "@type": "LocalBusiness", name: BRAND_NAME },
    areaServed: REGIONS.map((r) => r.name[locale]),
    ...(service.priceFrom
      ? { offers: { "@type": "Offer", priceCurrency: "UZS", priceSpecification: { "@type": "PriceSpecification", minPrice: service.priceFrom, priceCurrency: "UZS" } } }
      : {}),
  };
}

/** FAQPage with answered questions only; null when nothing is answered yet. */
export function faqLd(items: readonly FaqItem[], locale: Locale): Ld | null {
  const answered = items.filter((f) => f.a);
  if (answered.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: answered.map((f) => ({
      "@type": "Question",
      name: f.q[locale],
      acceptedAnswer: { "@type": "Answer", text: f.a?.[locale] },
    })),
  };
}

/** Breadcrumbs from site-relative hrefs ("/uz/services"); the last item is the current page. */
export function breadcrumbLd(items: { href?: string; label: string }[], currentUrl: string): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.label,
      item: b.href ? `${siteUrl}${b.href}` : currentUrl,
    })),
  };
}
