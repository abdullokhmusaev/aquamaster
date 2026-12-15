import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CtaBanner } from "~/components/site/cta-banner";
import { FaqList } from "~/components/site/faq-list";
import { JsonLd } from "~/components/site/json-ld";
import { PageHeader } from "~/components/site/page-header";
import { Section } from "~/components/ui/section";
import { FAQ } from "~/content/faq";
import { PAGES } from "~/content/pages";
import type { FaqGroup } from "~/content/types";
import type { AppLocale } from "~/i18n/routing";
import { pageMetadata } from "~/lib/metadata";
import { faqLd } from "~/lib/structured-data";
import { localeHref, ROUTES } from "~/lib/routes";
import { ctaLink, siteUrl } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "faq";
const GROUPS: FaqGroup[] = ["price", "service", "fish", "regions", "other"];
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, ROUTES.faq, PAGES.faq.title[locale], PAGES.faq.lead[locale]);
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.faq;

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.faq} navKey="faq">
      <JsonLd data={faqLd(FAQ, locale)} />
      <PageHeader
        title={copy.title[locale]}
        lead={copy.lead[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.faq}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />
      <Section className="pt-0!">
        <div className="space-y-10">
          {GROUPS.map((g) => {
            const items = FAQ.filter((f) => f.group === g);
            if (items.length === 0) return null;
            return (
              <div key={g}>
                <h2 className="mb-4 text-2xl font-extrabold">{copy.groups[g][locale]}</h2>
                <FaqList
                  items={items.map((f) => ({ id: f.id, q: f.q[locale], a: f.a?.[locale] ?? null }))}
                  todoLabel={t("common.todoAnswer")}
                />
              </div>
            );
          })}
        </div>
      </Section>
      <Section>
        <CtaBanner
          title={copy.lead[locale]}
          primary={{ href: ctaLink(PAGE, "bottom"), label: t("cta.telegram"), ctaId: "bottom" }}
        />
      </Section>
    </SiteShell>
  );
}
