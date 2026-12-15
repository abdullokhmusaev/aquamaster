import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PageHeader } from "~/components/site/page-header";
import { Section } from "~/components/ui/section";
import { PAGES } from "~/content/pages";
import type { AppLocale } from "~/i18n/routing";
import { pageMetadata } from "~/lib/metadata";
import { localeHref, ROUTES } from "~/lib/routes";
import { siteUrl } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "privacy";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const copy = PAGES.privacy;
  return pageMetadata(locale, ROUTES.privacy, copy.title[locale], copy.sections[0].text[locale].slice(0, 155));
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.privacy;

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.privacy}>
      <PageHeader
        title={copy.title[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.privacy}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />
      <Section className="pt-0!">
        <div className="max-w-3xl space-y-8">
          {copy.sections.map((s) => (
            <section key={s.title.uz}>
              <h2 className="text-2xl font-extrabold">{s.title[locale]}</h2>
              <p className="mt-2 text-lg text-muted">{s.text[locale]}</p>
            </section>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
