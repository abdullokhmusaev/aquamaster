import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CtaBanner } from "~/components/site/cta-banner";
import { PageHeader } from "~/components/site/page-header";
import { ServiceCard } from "~/components/site/service-card";
import { Section } from "~/components/ui/section";
import { PAGES } from "~/content/pages";
import { SERVICES } from "~/content/services";
import type { AppLocale } from "~/i18n/routing";
import { pageMetadata } from "~/lib/metadata";
import { localeHref, ROUTES, servicePath } from "~/lib/routes";
import { ctaLink, siteUrl } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "services";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, ROUTES.services, PAGES.services.title[locale], PAGES.services.lead[locale]);
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.services;

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.services} navKey="services">
      <PageHeader
        title={copy.title[locale]}
        lead={copy.lead[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.services}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />
      <Section className="pt-0!">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <li key={s.slug}>
              <ServiceCard
                href={localeHref(locale, servicePath(s.slug))}
                icon={s.icon}
                title={s.title[locale]}
                summary={s.summary[locale]}
                moreLabel={t("common.more")}
              />
            </li>
          ))}
        </ul>
      </Section>
      <Section>
        <CtaBanner
          title={PAGES.home.finalCta.title[locale]}
          lead={PAGES.home.finalCta.lead[locale]}
          primary={{ href: ctaLink(PAGE, "bottom"), label: t("cta.telegram"), ctaId: "bottom" }}
        />
      </Section>
    </SiteShell>
  );
}
