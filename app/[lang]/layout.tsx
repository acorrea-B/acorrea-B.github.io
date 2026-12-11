import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { getDictionary, isLocale, locales } from '@/lib/i18n';

import '../globals.css';

type LayoutProps = { children: ReactNode; params: Promise<{ lang: string }> };

/** One static tree per locale: /en/ and /es/. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return { title: meta.title, description: meta.description };
}

/** Root layout of a locale tree: sets the correct html lang for it. */
export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}
