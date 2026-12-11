import { notFound } from 'next/navigation';

import { getDictionary, isLocale, locales } from '@/lib/i18n';

/** Text link: accent colour, underline on hover, current page in semibold, visible focus ring. */
const linkClass =
  'inline-flex min-h-44 w-fit items-center text-accent-text underline-offset-4 transition-colors duration-(--duration-short) ease-(--ease-standard) hover:underline aria-[current=page]:font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/** Placeholder home: the portfolio design lands in the feature chain. */
export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto flex min-h-screen max-w-page flex-col justify-center gap-24 px-24">
      <p className="text-meta font-medium tracking-wide text-accent-text uppercase">
        {t.home.eyebrow}
      </p>
      <h1 className="text-heading-sm font-semibold">{t.home.title}</h1>
      <p className="text-ink-muted">{t.home.status}</p>
      {/* The legacy portfolio is a static file outside the Next router, so a plain anchor is right. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className={linkClass} href="/">
        {t.home.legacyLink}
      </a>
      <nav aria-label={t.language.label} className="flex gap-16 text-meta">
        {locales.map((locale) => (
          <a
            key={locale}
            className={linkClass}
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
