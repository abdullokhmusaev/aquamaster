import { type Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ClipGrid } from "~/components/site/clip-grid";
import { CtaBanner } from "~/components/site/cta-banner";
import { GalleryBrowser } from "~/components/site/gallery-browser";
import { TelegramIcon } from "~/components/site/icons";
import { MediaPlaceholder } from "~/components/site/media-placeholder";
import { PageHeader } from "~/components/site/page-header";
import { ButtonLink } from "~/components/ui/button-link";
import { Section, SectionHeading } from "~/components/ui/section";
import { GALLERY, VIDEOS } from "~/content/gallery";
import { PAGES } from "~/content/pages";
import { SERVICES } from "~/content/services";
import type { ClipTopic } from "~/content/types";
import type { AppLocale } from "~/i18n/routing";
import { localizeClip, localizeImage } from "~/lib/localize";
import { pageMetadata } from "~/lib/metadata";
import { localeHref, ROUTES } from "~/lib/routes";
import { channelUrl, ctaLink, siteUrl } from "~/lib/site-links";
import { SiteShell } from "../_components/site-shell";

const PAGE = "gallery";
type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, ROUTES.gallery, PAGES.gallery.title[locale], PAGES.gallery.lead[locale]);
}

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const copy = PAGES.gallery;

  const items = GALLERY.map((g) => ({
    id: g.id,
    serviceSlugs: g.serviceSlugs,
    caption: g.caption[locale],
    meta: [g.location?.[locale], g.tankVolumeL ? t("common.volume", { liters: g.tankVolumeL }) : null]
      .filter(Boolean)
      .join(" · "),
    before: g.before ? localizeImage(g.before, locale) : undefined,
    after: g.after ? localizeImage(g.after, locale) : undefined,
    images: (g.images ?? []).map((i) => localizeImage(i, locale)),
  }));

  return (
    <SiteShell locale={locale} page={PAGE} path={ROUTES.gallery} navKey="gallery">
      <PageHeader
        title={copy.title[locale]}
        lead={copy.lead[locale]}
        breadcrumbLabel={t("common.breadcrumb")}
        currentUrl={`${siteUrl}/${locale}${ROUTES.gallery}`}
        breadcrumbs={[{ href: localeHref(locale, ROUTES.home), label: t("nav.home") }, { label: copy.title[locale] }]}
      />

      {VIDEOS.length > 0 && (
        <Section className="pt-0!">
          <SectionHeading title={copy.bestTitle[locale]} lead={copy.bestLead[locale]} />
          <ClipGrid
            clips={VIDEOS.map((v) => localizeClip(v, locale))}
            filters={[
              { tag: "best", label: copy.filters.best[locale] },
              { tag: "*", label: copy.filters.all[locale] },
              ...(Object.keys(copy.filters.topics) as ClipTopic[]).map((topic) => ({
                tag: topic,
                label: copy.filters.topics[topic][locale],
              })),
            ]}
            labels={{ play: t.raw("common.playVideo") as string, close: t("common.close") }}
            eager={6}
          />
        </Section>
      )}

      <Section tone={VIDEOS.length > 0 ? "surface" : "white"} className={VIDEOS.length > 0 ? undefined : "pt-0!"}>
        <h2 className="sr-only">{copy.photosTitle[locale]}</h2>
        {items.length > 0 ? (
          <GalleryBrowser
            items={items}
            filters={SERVICES.map((s) => ({ slug: s.slug, label: s.title[locale] }))}
            labels={{
              all: t("common.all"),
              before: t("common.before"),
              after: t("common.after"),
              compare: t("common.compare"),
              close: t("common.close"),
              openPhoto: t.raw("common.openPhoto") as string,
            }}
          />
        ) : (
          <>
            <p className="mb-6 max-w-2xl text-lg text-muted">{copy.empty[locale]}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <MediaPlaceholder key={i} label={t("common.photoSoon")} />
              ))}
            </div>
            <ButtonLink href={channelUrl} variant="secondary" className="mt-8" icon={<TelegramIcon />}>
              {t("common.channelMore")}
            </ButtonLink>
          </>
        )}
      </Section>

      <Section>
        <CtaBanner
          title={PAGES.home.finalCta.title[locale]}
          lead={PAGES.home.finalCta.lead[locale]}
          primary={{ href: ctaLink(PAGE, "bottom"), label: t("cta.telegram"), ctaId: "bottom" }}
          links={[{ href: channelUrl, label: t("footer.channel"), kind: "telegram" }]}
        />
      </Section>
    </SiteShell>
  );
}
