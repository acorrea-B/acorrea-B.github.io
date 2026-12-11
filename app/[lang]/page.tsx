import { notFound } from 'next/navigation';

import { About } from '@/components/about';
import { Contact } from '@/components/contact';
import { Education } from '@/components/education';
import { Experience } from '@/components/experience';
import { Hero } from '@/components/hero';
import { Projects } from '@/components/projects';
import { Stack } from '@/components/stack';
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
      <Stack lang={lang} />
      <Education lang={lang} />
      <About lang={lang} />
      <Contact lang={lang} />
    </>
  );
}
