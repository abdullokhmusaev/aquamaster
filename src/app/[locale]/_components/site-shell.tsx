import { getTranslations } from "next-intl/server";

import { Footer } from "~/components/site/footer";
import { Header } from "~/components/site/header";
import { StickyCta } from "~/components/site/sticky-cta";
import { BRAND_NAME, PHONES, TAGLINE } from "~/content/site";
import { routing, type AppLocale } from "~/i18n/routing";
import { botUrl, channelUrl, ctaLink, formatPhone, instagramUrl, telHref } from "~/lib/site-links";
import { localeHref, NAV_KEYS, ROUTES, type RouteKey } from "~/lib/routes";

interface SiteShellProps {
  locale: AppLocale;
  /** Deep-link page id, e.g. "home", "svc-aquarium-cleaning" → payloads `w_<page>_<cta>`. */
  page: string;
  /** Current path without locale (for the language switch), e.g. "/services/aquarium-cleaning". */
  path: string;
  /** Which nav item is active. */
  navKey?: RouteKey;
  children: React.ReactNode;
}

/**
 * Page chrome: header, footer, sticky mobile CTA. Rendered by each page (not the layout) so every
 * CTA carries the page-specific payload — all on the server, zero client JS.
 */
export async function SiteShell({ locale, page, path, navKey, children }: SiteShellProps) {
  const t = await getTranslations({ locale });
  const firstPhone = PHONES[0];

  const nav = NAV_KEYS.map((key) => ({
    key,
    href: localeHref(locale, ROUTES[key]),
    label: t(`nav.${key}`),
    current: key === navKey,
  }));
  const languages = routing.locales.map((l) => ({
    locale: l,
    href: localeHref(l, path),
    label: t(`language.${l}`),
    short: t(`language.${l}Short`),
    current: l === locale,
  }));

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold"
      >
        {t("a11y.skipToContent")}
      </a>
      <Header
        brand={BRAND_NAME}
        homeHref={localeHref(locale, ROUTES.home)}
        nav={nav}
        languages={languages}
        cta={{ href: ctaLink(page, "header"), label: t("cta.telegram"), ctaId: "header" }}
        labels={{ openMenu: t("a11y.openMenu"), mainNav: t("a11y.mainNav"), language: t("a11y.language") }}
      />
      <main id="main">{children}</main>
      <Footer
        brand={BRAND_NAME}
        homeHref={localeHref(locale, ROUTES.home)}
        tagline={TAGLINE[locale]}
        phones={PHONES.map((p) => ({
          name: p.name,
          display: formatPhone(p.e164),
          href: telHref(p.e164),
          placeholder: p.placeholder,
        }))}
        nav={nav}
        social={{
          bot: { href: ctaLink(page, "footer"), label: t("footer.bot"), ctaId: "footer" },
          channel: { href: channelUrl, label: t("footer.channel") },
          instagram: instagramUrl ? { href: instagramUrl, label: t("footer.instagram") } : undefined,
        }}
        labels={{
          open247: t("footer.open247"),
          coverage: t("footer.coverage"),
          contacts: t("footer.contacts"),
          follow: t("footer.follow"),
          rights: t("footer.rights", { year: new Date().getFullYear() }),
          siteNav: t("a11y.mainNav"),
        }}
        privacy={{ href: localeHref(locale, ROUTES.privacy), label: t("nav.privacy") }}
      />
      <StickyCta
        telegram={{ href: ctaLink(page, "sticky"), label: t("cta.telegramShort"), ctaId: "sticky" }}
        call={{ href: firstPhone ? telHref(firstPhone.e164) : botUrl, label: t("cta.call"), ctaId: "sticky-call" }}
      />
    </>
  );
}
