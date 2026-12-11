import type { Metadata } from 'next';

import { defaultLocale, getDictionary, locales, type Locale } from '@/lib/i18n';

/** Site origin of the published portfolio (seo-structured-data@1.1.0). */
export const siteOrigin = 'https://acorrea-b.com';

/** Absolute page URL of a locale; trailingSlash is on, so it always ends in "/". */
export const localeUrl = (lang: Locale): string => `${siteOrigin}/${lang}/`;

const ogLocales: Record<Locale, string> = { en: 'en_US', es: 'es_CO' };

/** Per-locale metadata: title, description, canonical, hreflang, Open Graph, Twitter and robots. */
export function buildMetadata(lang: Locale): Metadata {
  const { meta, brand } = getDictionary(lang);
  const url = localeUrl(lang);
  const other = locales.filter((locale) => locale !== lang);

  return {
    metadataBase: new URL(siteOrigin),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(locales.map((locale) => [locale, localeUrl(locale)])),
        'x-default': localeUrl(defaultLocale),
      },
    },
    openGraph: {
      type: 'website',
      siteName: brand.name,
      title: meta.title,
      description: meta.description,
      url,
      locale: ogLocales[lang],
      alternateLocale: other.map((locale) => ogLocales[locale]).join(','),
    },
    twitter: { card: 'summary', title: meta.title, description: meta.description },
    robots: { index: true, follow: true },
  };
}
