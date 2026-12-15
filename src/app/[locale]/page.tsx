import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BeforeAfter } from "~/components/site/before-after";
import { CtaBanner } from "~/components/site/cta-banner";
import { FaqList } from "~/components/site/faq-list";
import { HeroVideo } from "~/components/site/hero-video";
import { ArrowIcon, PhoneIcon, TelegramIcon } from "~/components/site/icons";
import { JsonLd } from "~/components/site/json-ld";
import { MediaPlaceholder } from "~/components/site/media-placeholder";
import { ProcessSteps } from "~/components/site/process-steps";
import { RegionList } from "~/components/site/region-list";
import { ServiceCard } from "~/components/site/service-card";
import { TestimonialList } from "~/components/site/testimonial-list";
import { TrustStrip } from "~/components/site/trust-strip";
import { VideoFacade } from "~/components/site/video-facade";
import { ButtonLink } from "~/components/ui/button-link";
import { Section, SectionHeading } from "~/components/ui/section";
import { FAQ } from "~/content/faq";
import { featuredPairs, HERO_VIDEO, VIDEOS } from "~/content/gallery";
import { HOME } from "~/content/home";
import { PAGES } from "~/content/pages";
import { PROCESS } from "~/content/process";
import { REGIONS } from "~/content/regions";
import { SERVICES } from "~/content/services";
import { PHONES, TRUST_STATS } from "~/content/site";
import { TESTIMONIALS } from "~/content/testimonials";
import type { AppLocale } from "~/i18n/routing";
import { localizeImage, localizeVideo } from "~/lib/localize";
import { pageMetadata } from "~/lib/metadata";
import { localBusinessLd } from "~/lib/structured-data";
import { localeHref, ROUTES, servicePath } from "~/lib/routes";
import { channelUrl, ctaLink, instagramUrl, telHref } from "~/lib/site-links";
import { SiteShell } from "./_components/site-shell";

const PAGE = "home";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, ROUTES.home, null, t("defaultDescription"));
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.home;
  const phone = PHONES[0];
  const pairs = featuredPairs(4);
  const videos = VIDEOS.slice(0, 3);
  const call = phone ? { href: telHref(phone.e164), label: t("cta.call"), ctaId: "call" } : undefined;

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.home} navKey="home">
      <JsonLd data={localBusinessLd(locale)} />
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden bg-sea-950 text-white">
        {HERO_VIDEO ? (
          <>
            <HeroVideo {...HERO_VIDEO} />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-sea-950/90 via-sea-950/60 to-sea-950/20" />
          </>
        ) : (
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-sea-500/30 blur-3xl" />
            <div className="absolute -bottom-40 -left-24 size-[24rem] rounded-full bg-sea-300/20 blur-3xl" />
            <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-16 w-full text-white sm:h-24">
              <path fill="currentColor" d="M0 64c120 32 240 48 360 37s240-48 360-48 240 37 360 48 240-5 360-21v40H0Z" />
            </svg>
          </div>
        )}
        <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-32">
          <p className="mb-3 text-sm font-bold tracking-wider text-sea-300 uppercase">{HOME.hero.eyebrow[locale]}</p>
          <h1 className="max-w-3xl text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-6xl">
            {HOME.hero.title[locale]}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-sea-100 sm:text-xl">{HOME.hero.lead[locale]}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={ctaLink(PAGE, "hero")} ctaId="hero" size="lg" icon={<TelegramIcon />}>
              {t("cta.telegram")}
            </ButtonLink>
            {call && (
              <ButtonLink href={call.href} ctaId="hero-call" size="lg" variant="light" icon={<PhoneIcon />}>
                {call.label}
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <Section tone="white" className="pt-6!">
        <h2 className="sr-only">{copy.trustTitle[locale]}</h2>
        <TrustStrip
          facts={copy.trustFacts.map((f) => f[locale])}
          stats={TRUST_STATS.map((s) => ({ value: s.value, label: s.label[locale] }))}
        />
      </Section>

      {/* 3. Before / after */}
      <Section tone="surface">
        <SectionHeading title={copy.beforeAfter.title[locale]} lead={copy.beforeAfter.lead[locale]} />
        <div className="grid gap-6 md:grid-cols-2">
          {pairs.length > 0
            ? pairs.map((p) =>
                p.before && p.after ? (
                  <figure key={p.id}>
                    <BeforeAfter
                      before={localizeImage(p.before, locale)}
                      after={localizeImage(p.after, locale)}
                      labels={{ before: t("common.before"), after: t("common.after"), compare: t("common.compare") }}
                    />
                    <figcaption className="mt-2 font-semibold">{p.caption[locale]}</figcaption>
                  </figure>
                ) : null,
              )
            : [0, 1].map((i) => <MediaPlaceholder key={i} label={`${t("common.before")} / ${t("common.after")}`} />)}
        </div>
        <ButtonLink href={localeHref(locale, ROUTES.gallery)} variant="secondary" className="mt-8" icon={<ArrowIcon />}>
          {t("common.seeAll")}
        </ButtonLink>
      </Section>

      {/* 4. Services */}
      <Section>
        <SectionHeading title={copy.services.title[locale]} lead={copy.services.lead[locale]} />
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

      {/* 5. How we work */}
      <Section tone="deep">
        <SectionHeading title={copy.process.title[locale]} invert />
        <ProcessSteps steps={PROCESS.map((s) => ({ title: s.title[locale], text: s.text[locale] }))} invert />
        <ButtonLink href={localeHref(locale, ROUTES.process)} variant="light" className="mt-8" icon={<ArrowIcon />}>
          {t("common.more")}
        </ButtonLink>
      </Section>

      {/* 6. Videos */}
      <Section>
        <SectionHeading title={copy.videos.title[locale]} lead={copy.videos.lead[locale]} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {videos.length > 0
            ? videos.map((v) => (
                <VideoFacade
                  key={v.id}
                  video={localizeVideo(v, locale)}
                  playLabel={t("common.playVideo", { title: v.title[locale] })}
                />
              ))
            : [0, 1, 2].map((i) => (
                <MediaPlaceholder key={i} ratio="9/16" label={copy.videos.title[locale]} className={i === 2 ? "hidden md:grid" : ""} />
              ))}
        </div>
        <ButtonLink href={channelUrl} variant="secondary" className="mt-8" icon={<TelegramIcon />}>
          {t("common.channelMore")}
        </ButtonLink>
      </Section>

      {/* 7. Fish & food teaser */}
      <Section tone="surface">
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <p aria-hidden className="mb-3 text-4xl">🐠 🐟 🐡</p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{copy.fish.title[locale]}</h2>
            <p className="mt-3 max-w-2xl text-lg text-muted">{copy.fish.text[locale]}</p>
          </div>
          <ButtonLink href={ctaLink(PAGE, "fish")} ctaId="fish" size="lg" icon={<TelegramIcon />}>
            {t("cta.telegram")}
          </ButtonLink>
        </div>
      </Section>

      {/* 8. Testimonials — only real ones (B11) */}
      {TESTIMONIALS.length > 0 && (
        <Section>
          <SectionHeading title={copy.testimonials.title[locale]} />
          <TestimonialList
            items={TESTIMONIALS.map((x) => ({
              id: x.id,
              name: x.name,
              text: x.text[locale],
              image: x.image ? localizeImage(x.image, locale) : undefined,
            }))}
          />
        </Section>
      )}

      {/* 9. Coverage */}
      <Section>
        <SectionHeading title={copy.coverage.title[locale]} lead={copy.coverage.lead[locale]} />
        <RegionList regions={REGIONS.map((r) => ({ id: r.id, name: r.name[locale] }))} />
      </Section>

      {/* 10. FAQ teaser */}
      <Section tone="surface">
        <SectionHeading title={copy.faq.title[locale]} />
        <FaqList
          items={FAQ.slice(0, 4).map((f) => ({ id: f.id, q: f.q[locale], a: f.a?.[locale] ?? null }))}
          todoLabel={t("common.todoAnswer")}
        />
        <ButtonLink href={localeHref(locale, ROUTES.faq)} variant="secondary" className="mt-8" icon={<ArrowIcon />}>
          {t("common.seeAll")}
        </ButtonLink>
      </Section>

      {/* 11. Final CTA */}
      <Section>
        <CtaBanner
          title={copy.finalCta.title[locale]}
          lead={copy.finalCta.lead[locale]}
          primary={{ href: ctaLink(PAGE, "bottom"), label: t("cta.telegram"), ctaId: "bottom" }}
          call={call}
          links={[
            { href: channelUrl, label: t("footer.channel"), kind: "telegram" },
            ...(instagramUrl ? [{ href: instagramUrl, label: t("footer.instagram"), kind: "instagram" as const }] : []),
          ]}
        />
      </Section>
    </SiteShell>
  );
}
