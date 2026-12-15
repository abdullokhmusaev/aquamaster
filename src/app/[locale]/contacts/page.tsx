import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ClockIcon, InstagramIcon, PhoneIcon, TelegramIcon } from "~/components/site/icons";
import { JsonLd } from "~/components/site/json-ld";
import { PageHeader } from "~/components/site/page-header";
import { QrCode } from "~/components/site/qr-code";
import { RegionList } from "~/components/site/region-list";
import { ButtonLink } from "~/components/ui/button-link";
import { Section } from "~/components/ui/section";
import { TodoBadge } from "~/components/ui/todo-badge";
import { PAGES } from "~/content/pages";
import { REGIONS } from "~/content/regions";
import { PHONES } from "~/content/site";
import type { AppLocale } from "~/i18n/routing";
import { pageMetadata } from "~/lib/metadata";
import { localBusinessLd } from "~/lib/structured-data";
import { localeHref, ROUTES } from "~/lib/routes";
import { channelUrl, ctaLink, formatPhone, instagramUrl, siteUrl, telHref } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "contacts";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, ROUTES.contacts, PAGES.contacts.title[locale], PAGES.contacts.lead[locale]);
}

const card = "rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)]";

export default async function ContactsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.contacts;
  const qrLink = ctaLink(PAGE, "qr");

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.contacts} navKey="contacts">
      <JsonLd data={localBusinessLd(locale)} />
      <PageHeader
        title={copy.title[locale]}
        lead={copy.lead[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.contacts}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />
      <Section className="pt-0!">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className={`${card} lg:col-span-2`}>
            <h2 className="text-2xl font-extrabold">{copy.botTitle[locale]}</h2>
            <p className="mt-2 text-lg text-muted">{copy.botText[locale]}</p>
            <ButtonLink href={ctaLink(PAGE, "main")} ctaId="main" size="lg" className="mt-5 w-full sm:w-auto" icon={<TelegramIcon />}>
              {t("cta.telegram")}
            </ButtonLink>
          </div>
          <div className={`${card} hidden text-center lg:block`}>
            <QrCode value={qrLink} label={copy.qrTitle[locale]} className="mx-auto size-44" />
            <p className="mt-3 text-sm font-semibold text-muted">{copy.qrTitle[locale]}</p>
          </div>

          <div className={card}>
            <h2 className="mb-3 text-xl font-extrabold">{copy.phonesTitle[locale]}</h2>
            <ul className="space-y-3">
              {PHONES.map((p, i) => (
                <li key={`${p.e164}-${i}`}>
                  <ButtonLink href={telHref(p.e164)} variant="secondary" className="w-full justify-start" icon={<PhoneIcon />}>
                    {formatPhone(p.e164)} — {p.name}
                  </ButtonLink>
                  {p.placeholder && <TodoBadge note="Real phone number" />}
                </li>
              ))}
            </ul>
          </div>

          <div className={card}>
            <h2 className="mb-3 text-xl font-extrabold">{copy.socialTitle[locale]}</h2>
            <ul className="space-y-3">
              <li>
                <ButtonLink href={channelUrl} variant="secondary" className="w-full justify-start" icon={<TelegramIcon />}>
                  {t("footer.channel")}
                </ButtonLink>
              </li>
              <li>
                {instagramUrl ? (
                  <ButtonLink href={instagramUrl} variant="secondary" className="w-full justify-start" icon={<InstagramIcon />}>
                    {t("footer.instagram")}
                  </ButtonLink>
                ) : (
                  <span className="text-muted">
                    {t("footer.instagram")} <TodoBadge note="Instagram URL (NEXT_PUBLIC_INSTAGRAM_URL)" />
                  </span>
                )}
              </li>
            </ul>
          </div>

          <div className={card}>
            <h2 className="mb-3 text-xl font-extrabold">{copy.hoursTitle[locale]}</h2>
            <p className="flex items-center gap-2 text-lg font-bold text-sea-800">
              <ClockIcon /> {t("contacts.open247")}
            </p>
          </div>
        </div>
      </Section>
      <Section tone="surface">
        <h2 className="mb-6 text-2xl font-extrabold">{copy.coverageTitle[locale]}</h2>
        <RegionList regions={REGIONS.map((r) => ({ id: r.id, name: r.name[locale] }))} />
      </Section>
    </SiteShell>
  );
}
