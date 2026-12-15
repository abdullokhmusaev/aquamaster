import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CtaBanner } from "~/components/site/cta-banner";
import { TelegramIcon } from "~/components/site/icons";
import { MediaPlaceholder } from "~/components/site/media-placeholder";
import { PageHeader } from "~/components/site/page-header";
import { ButtonLink } from "~/components/ui/button-link";
import { Section, SectionHeading } from "~/components/ui/section";
import { TodoBadge } from "~/components/ui/todo-badge";
import { PAGES } from "~/content/pages";
import { PHONES } from "~/content/site";
import type { AppLocale } from "~/i18n/routing";
import { pageMetadata } from "~/lib/metadata";
import { localeHref, ROUTES } from "~/lib/routes";
import { channelUrl, ctaLink, siteUrl } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "about";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, ROUTES.about, PAGES.about.title[locale], PAGES.about.lead[locale]);
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.about;
  // Team = the people answering the phones (owner's template). Photos: TODO(owner).
  const team = [...new Set(PHONES.map((p) => p.name))];

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.about} navKey="about">
      <PageHeader
        title={copy.title[locale]}
        lead={copy.lead[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.about}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />
      <Section className="pt-0!">
        <SectionHeading title={copy.storyTitle[locale]} />
        <p className="max-w-3xl text-lg text-muted">{copy.story?.[locale] ?? <TodoBadge note="Your story" />}</p>
      </Section>
      <Section tone="surface">
        <SectionHeading title={copy.teamTitle[locale]} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((name) => (
            <li key={name}>
              <MediaPlaceholder ratio="1/1" label={name} />
              <p className="mt-3 text-lg font-extrabold">{name}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section>
        <SectionHeading title={copy.channelTitle[locale]} lead={copy.channelText[locale]} />
        <ButtonLink href={channelUrl} variant="secondary" icon={<TelegramIcon />}>
          {t("footer.channel")}
        </ButtonLink>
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
