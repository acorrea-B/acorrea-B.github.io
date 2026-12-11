import type { Metadata } from 'next';

import { content } from '@/lib/content';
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
  // A path ending in .png: Pages derives the content type from the extension. metadataBase makes it absolute.
  const imagePath = `/${lang}/og.png`;
  const alt = `${brand.name}, ${meta.jobTitle}`;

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
      alternateLocale: other.map((locale) => ogLocales[locale]),
      images: [{ url: imagePath, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [{ url: imagePath, alt }],
    },
    robots: { index: true, follow: true },
  };
}

/** Topics of the Person node (seo-structured-data@1.1.0 section 2); proper nouns, never translated. */
const knowsAbout = ['Python', 'Serverless AWS', 'Payments', 'Fintech', 'AI harness engineering'];

/**
 * Person + WebSite graph of a locale page. Contact data never enters: no email, telephone,
 * address, birth date or image; sameAs is read from the content links.
 */
export function buildJsonLd(lang: Locale) {
  const { meta, brand } = getDictionary(lang);
  const url = localeUrl(lang);
  const personId = `${url}#person`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: brand.name,
        jobTitle: meta.jobTitle,
        url,
        sameAs: content.contact.links.map((link) => link.url),
        knowsAbout,
      },
      {
        '@type': 'WebSite',
        '@id': `${url}#website`,
        url,
        name: brand.name,
        inLanguage: lang,
        publisher: { '@id': personId },
      },
    ],
  };
}
