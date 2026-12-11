import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { JsonLd } from '@/components/json-ld';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getDictionary, isLocale, locales } from '@/lib/i18n';
import { schemeInitScript } from '@/lib/scheme';
import { buildJsonLd, buildMetadata } from '@/lib/seo';

import '../globals.css';

type LayoutProps = { children: ReactNode; params: Promise<{ lang: string }> };

/** One static tree per locale: /en/ and /es/. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

/** Emits <meta name="color-scheme" content="light dark"> so the first frame already follows the OS. */
export const viewport: Viewport = { colorScheme: 'light dark' };

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildMetadata(lang);
}

const skipLink =
  'sr-only focus:not-sr-only focus:fixed focus:top-16 focus:left-16 focus:z-50 focus:inline-flex focus:min-h-44 focus:items-center focus:rounded-buttons focus:bg-action focus:px-24 focus:text-body-md focus:font-medium focus:text-action-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/**
 * Root layout of a locale tree: html lang, the pre-paint head script, skip link, header, the one
 * main landmark and footer. suppressHydrationWarning is on <html> only, because the head script
 * adds the `js` class and data-scheme before React hydrates.
 */
export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: schemeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className={skipLink}>
          {getDictionary(lang).a11y.skip}
        </a>
        <SiteHeader lang={lang} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter lang={lang} />
        <JsonLd data={buildJsonLd(lang)} />
      </body>
    </html>
  );
}
