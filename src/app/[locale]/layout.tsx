import "~/styles/globals.css";

import { type Metadata } from "next";
import { Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Analytics } from "~/components/site/analytics";
import { env } from "~/env";
import { routing } from "~/i18n/routing";
import { siteUrl } from "~/lib/site-links";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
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
    icons: [{ rel: "icon", url: "/favicon.ico" }],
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
    <html lang={locale} className={manrope.variable}>
      <body>
        {children}
        {(env.NEXT_PUBLIC_GA_ID ?? env.NEXT_PUBLIC_YANDEX_METRICA_ID) && (
          <Analytics gaId={env.NEXT_PUBLIC_GA_ID} yandexId={env.NEXT_PUBLIC_YANDEX_METRICA_ID} />
        )}
      </body>
    </html>
  );
}
