import { type Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BeforeAfter } from "~/components/site/before-after";
import { Checklist } from "~/components/site/checklist";
import { CtaBanner } from "~/components/site/cta-banner";
import { FaqList } from "~/components/site/faq-list";
import { PhoneIcon, TelegramIcon } from "~/components/site/icons";
import { JsonLd } from "~/components/site/json-ld";
import { MediaPlaceholder } from "~/components/site/media-placeholder";
import { PageHeader } from "~/components/site/page-header";
import { ProcessSteps } from "~/components/site/process-steps";
import { ServiceCard } from "~/components/site/service-card";
import { VideoFacade } from "~/components/site/video-facade";
import { ButtonLink } from "~/components/ui/button-link";
import { Section, SectionHeading } from "~/components/ui/section";
import { TodoBadge } from "~/components/ui/todo-badge";
import { getFaq } from "~/content/faq";
import { GALLERY, VIDEOS } from "~/content/gallery";
import { PAGES } from "~/content/pages";
import { PROCESS } from "~/content/process";
import { getService, SERVICES } from "~/content/services";
import { PHONES } from "~/content/site";
import type { AppLocale } from "~/i18n/routing";
import { localizeImage, localizeVideo } from "~/lib/localize";
import { pageMetadata } from "~/lib/metadata";
import { faqLd, serviceLd } from "~/lib/structured-data";
import { localeHref, ROUTES, servicePath } from "~/lib/routes";
import { ctaLink, siteUrl, telHref } from "~/lib/site-links";
import { SiteShell } from "../../_components/site-shell";

type Props = { params: Promise<{ locale: AppLocale; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata(locale, servicePath(slug), service.seo.title[locale], service.seo.description[locale]);
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.service;
  const page = `svc-${slug}`;
  const phone = PHONES[0];

  // Service-specific steps, or the general process when none are written yet.
  const steps = (service.steps.length > 0 ? service.steps : PROCESS).map((s) => ({
    title: s.title[locale],
    text: s.text[locale],
  }));
  const pairs = GALLERY.filter((g) => g.serviceSlugs.includes(slug) && g.before && g.after).slice(0, 3);
  const videos = VIDEOS.filter((v) => service.videoIds.includes(v.id) || v.serviceSlugs?.includes(slug)).slice(0, 3);
  const faq = getFaq(service.faqIds);
  const labels = { before: t("common.before"), after: t("common.after"), compare: t("common.compare") };

  return (
    <SiteShell locale={locale} page={page} path={servicePath(slug)} navKey="services">
      <JsonLd data={serviceLd(service, locale, `${siteUrl}/${locale}${servicePath(slug)}`)} />
      <JsonLd data={faqLd(faq, locale)} />
      <PageHeader
        title={service.title[locale]}
        lead={service.intro[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${servicePath(slug)}`}
        breadcrumbs={[
          { href: localeHref(locale, ROUTES.home), label: t("nav.home") },
          { href: localeHref(locale, ROUTES.services), label: t("nav.services") },
          { label: service.title[locale] },
        ]}
      >
        <ButtonLink href={ctaLink(page, "hero")} ctaId="hero" size="lg" icon={<TelegramIcon />}>
          {t("cta.telegram")}
        </ButtonLink>
        {phone && (
          <ButtonLink href={telHref(phone.e164)} ctaId="hero-call" size="lg" variant="secondary" icon={<PhoneIcon />}>
            {t("cta.call")}
          </ButtonLink>
        )}
      </PageHeader>

      <Section className="pt-4!">
        <SectionHeading title={copy.includesTitle[locale]} />
        <Checklist items={service.includes[locale]} />
      </Section>

      <Section tone="surface">
        <SectionHeading title={copy.stepsTitle[locale]} />
        <ProcessSteps steps={steps} />
      </Section>

      <Section>
        <SectionHeading title={copy.resultsTitle[locale]} />
        <div className="grid gap-6 md:grid-cols-2">
          {pairs.length > 0
            ? pairs.map((p) =>
                p.before && p.after ? (
                  <figure key={p.id}>
                    <BeforeAfter before={localizeImage(p.before, locale)} after={localizeImage(p.after, locale)} labels={labels} />
                    <figcaption className="mt-2 font-semibold">{p.caption[locale]}</figcaption>
                  </figure>
                ) : null,
              )
            : [0, 1].map((i) => <MediaPlaceholder key={i} label={`${labels.before} / ${labels.after}`} />)}
        </div>
      </Section>

      {videos.length > 0 && (
        <Section tone="surface">
          <SectionHeading title={copy.videosTitle[locale]} />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {videos.map((v) => (
              <VideoFacade key={v.id} video={localizeVideo(v, locale)} playLabel={t("common.playVideo", { title: v.title[locale] })} />
            ))}
          </div>
        </Section>
      )}

      <Section>
        <div className="rounded-[var(--radius-card)] border-2 border-sea-200 bg-sea-50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold">{copy.priceTitle[locale]}</h2>
          {service.priceFrom ? (
            <p className="mt-2 text-3xl font-extrabold text-sea-800">
              {t("common.priceFrom", { price: service.priceFrom.toLocaleString("ru-RU") })}
            </p>
          ) : (
            <p className="mt-2 text-lg text-muted">
              {copy.priceNoNumber[locale]}
              <TodoBadge note="“From” price for this service (decision B9)" />
            </p>
          )}
          {service.priceNote && <p className="mt-2 text-muted">{service.priceNote[locale]}</p>}
          <ButtonLink href={ctaLink(page, "price")} ctaId="price" className="mt-5" icon={<TelegramIcon />}>
            {t("cta.telegram")}
          </ButtonLink>
        </div>
      </Section>

      {faq.length > 0 && (
        <Section tone="surface">
          <SectionHeading title={copy.faqTitle[locale]} />
          <FaqList items={faq.map((f) => ({ id: f.id, q: f.q[locale], a: f.a?.[locale] ?? null }))} todoLabel={t("common.todoAnswer")} />
        </Section>
      )}

      <Section>
        <CtaBanner
          title={PAGES.home.finalCta.title[locale]}
          lead={PAGES.home.finalCta.lead[locale]}
          primary={{ href: ctaLink(page, "bottom"), label: t("cta.telegram"), ctaId: "bottom" }}
          call={phone ? { href: telHref(phone.e164), label: t("cta.call"), ctaId: "call" } : undefined}
        />
      </Section>

      <Section tone="surface">
        <SectionHeading title={copy.otherServices[locale]} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.filter((s) => s.slug !== slug).slice(0, 3).map((s) => (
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
    </SiteShell>
  );
}
