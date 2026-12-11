import { notFound } from 'next/navigation';

import { getDictionary, isLocale, locales } from '@/lib/i18n';

/** Placeholder home: the portfolio design lands in the feature chain. */
export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6">
      <p className="text-sm font-medium tracking-wide text-accent uppercase">{t.home.eyebrow}</p>
      <h1 className="text-4xl font-semibold">{t.home.title}</h1>
      <p className="text-muted">{t.home.status}</p>
      {/* The legacy portfolio is a static file outside the Next router, so a plain anchor is right. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="link w-fit" href="/">
        {t.home.legacyLink}
      </a>
      <nav aria-label={t.language.label} className="flex gap-4 text-sm">
        {locales.map((locale) => (
          <a
            key={locale}
            className="link"
            href={`/${locale}/`}
            lang={locale}
            aria-current={locale === lang ? 'page' : undefined}
          >
            {t.language[locale]}
          </a>
        ))}
      </nav>
    </main>
  );
}
