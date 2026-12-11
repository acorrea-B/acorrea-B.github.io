import { getDictionary, type Locale } from '@/lib/i18n';

import { Reveal } from './reveal';
import { Section } from './section';

/** About section (#about): the first-person summary, set large in the serif face. */
export function About({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <Section
      id="about"
      icon="user"
      eyebrowText={t.about.eyebrow}
      title={t.about.title}
      layout="split"
    >
      <Reveal index={1}>
        <p
          data-about-body
          className="max-w-[62ch] font-serif text-subheading leading-[1.5] text-ink max-sm:text-title-sm"
        >
          {t.about.body}
        </p>
      </Reveal>
    </Section>
  );
}
