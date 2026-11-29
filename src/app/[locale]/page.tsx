import type { Metadata } from "next";
import { MarketingHome } from "@/components/marketing-home/MarketingHome";
import { Experience } from "@/components/layout/Experience";
import { i18nAlternates, isLocale, ogLocale, defaultLocale, type AppLocale } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { HOME_META } from "@/lib/meta";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: AppLocale = isLocale(raw) ? raw : defaultLocale;
  const { title, description } = HOME_META[locale];
  return {
    title: { absolute: title },
    description,
    alternates: i18nAlternates(locale, "/"),
    openGraph: {
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
      title,
      description,
      url: `${SITE.url}/${locale}`,
      locale: ogLocale[locale],
    },
  };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return locale === "fr" ? <MarketingHome /> : <Experience />;
}
