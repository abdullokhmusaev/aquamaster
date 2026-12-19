import "~/styles/globals.css";

import { type Metadata } from "next";
import { Nunito } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Analytics } from "~/components/site/analytics";
import { env } from "~/env";
import { routing } from "~/i18n/routing";
import { siteUrl } from "~/lib/site-links";

const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  variable: "--font-nunito",
  display: "swap",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("defaultTitle"), template: t("titleTemplate") },
    description: t("defaultDescription"),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    openGraph: { images: [{ url: "/og-image-1200x630.png", width: 1200, height: 630, alt: "AQUA MASTER" }] },
    twitter: { card: "summary_large_image", images: ["/og-image-1200x630.png"] },
    verification: {
      ...(env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
      ...(env.NEXT_PUBLIC_YANDEX_VERIFICATION ? { yandex: env.NEXT_PUBLIC_YANDEX_VERIFICATION } : {}),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={nunito.variable}>
      <body>
        {children}
        {(env.NEXT_PUBLIC_GA_ID ?? env.NEXT_PUBLIC_YANDEX_METRICA_ID) && (
          <Analytics gaId={env.NEXT_PUBLIC_GA_ID} yandexId={env.NEXT_PUBLIC_YANDEX_METRICA_ID} />
        )}
      </body>
    </html>
  );
}
