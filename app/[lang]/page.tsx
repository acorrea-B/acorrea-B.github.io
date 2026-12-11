import { notFound } from 'next/navigation';

import { Reveal } from '@/components/reveal';
import { getDictionary, isLocale } from '@/lib/i18n';

/** Text link: accent colour, underline on hover, visible focus ring. */
const linkClass =
  'inline-flex min-h-44 w-fit items-center text-accent-text underline-offset-4 transition-colors duration-(--duration-short) ease-(--ease-standard) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/** Placeholder home: the portfolio design lands in the feature chain. The layout owns <main>. */
export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <div className="mx-auto flex max-w-page flex-col justify-center gap-24 px-24 py-64">
      <Reveal index={0}>
        <p className="text-meta font-medium tracking-wide text-accent-text uppercase">
          {t.home.eyebrow}
        </p>
      </Reveal>
      <Reveal index={1}>
        <h1 className="text-heading-sm font-semibold">{t.home.title}</h1>
      </Reveal>
      <Reveal index={2}>
        <p className="text-ink-muted">{t.home.status}</p>
      </Reveal>
      <Reveal index={3}>
        {/* The legacy portfolio is a static file outside the Next router, so a plain anchor is right. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className={linkClass} href="/">
          {t.home.legacyLink}
        </a>
      </Reveal>
    </div>
  );
}
