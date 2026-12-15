import { getLocale, getTranslations } from "next-intl/server";

import { ButtonLink } from "~/components/ui/button-link";
import { Section, SectionHeading } from "~/components/ui/section";
import { hasLocale } from "next-intl";
import { routing } from "~/i18n/routing";
import { localeHref, ROUTES } from "~/lib/routes";
import { SiteShell } from "./_components/site-shell";

export default async function LocaleNotFound() {
  const requested = await getLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "notFound" });
  return (
    <SiteShell locale={locale} page="404" path={ROUTES.home}>
      <Section className="min-h-[50vh]">
        <SectionHeading as="h1" eyebrow="404" title={t("title")} lead={t("text")} />
        <ButtonLink href={localeHref(locale, ROUTES.home)} variant="secondary">
          {t("back")}
        </ButtonLink>
      </Section>
    </SiteShell>
  );
}
