import { notFound } from 'next/navigation';

import { Experience } from '@/components/experience';
import { Hero } from '@/components/hero';
import { Projects } from '@/components/projects';
import { isLocale } from '@/lib/i18n';

/** One-page portfolio: sections land here in reading order; the layout owns <main>. */
export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <>
      <Hero lang={lang} />
      <Experience lang={lang} />
      <Projects lang={lang} />
    </>
  );
}
