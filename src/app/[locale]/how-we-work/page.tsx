import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CtaBanner } from "~/components/site/cta-banner";
import { PageHeader } from "~/components/site/page-header";
import { ProcessSteps } from "~/components/site/process-steps";
import { Section } from "~/components/ui/section";
import { TodoBadge } from "~/components/ui/todo-badge";
import { PAGES } from "~/content/pages";
import { PROCESS } from "~/content/process";
import type { L10n } from "~/content/types";
import type { AppLocale } from "~/i18n/routing";
import { pageMetadata } from "~/lib/metadata";
import { localeHref, ROUTES } from "~/lib/routes";
import { ctaLink, siteUrl } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "process";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, ROUTES.process, PAGES.process.title[locale], PAGES.process.lead[locale]);
}

export default async function ProcessPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.process;
  const blocks: { title: L10n; text: L10n | null }[] = [
    { title: copy.safetyTitle, text: copy.safetyText },
    { title: copy.afterTitle, text: copy.afterText },
    { title: copy.hoursTitle, text: copy.hoursText },
    { title: copy.regionsTitle, text: copy.regionsText },
  ];

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.process} navKey="process">
      <PageHeader
        title={copy.title[locale]}
        lead={copy.lead[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.process}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />
      <Section className="pt-0!">
        <ProcessSteps steps={PROCESS.map((s) => ({ title: s.title[locale], text: s.text[locale] }))} />
      </Section>
      <Section tone="surface">
        <div className="grid gap-4 md:grid-cols-2">
          {blocks.map((b) => (
            <div key={b.title.uz} className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)]">
              <h2 className="text-xl font-extrabold">{b.title[locale]}</h2>
              <p className="mt-2 text-muted">{b.text?.[locale] ?? <TodoBadge note="Text from the owner" />}</p>
            </div>
          ))}
        </div>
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
