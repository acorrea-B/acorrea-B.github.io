import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon } from './icon';
import { Reveal } from './reveal';
import { Section } from './section';

/** Education section (#education): the two studies and the spoken languages line. */
export function Education({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <Section
      id="education"
      icon="graduation-cap"
      eyebrowText={t.education.eyebrow}
      title={t.education.title}
    >
      <ul className="mt-24 grid grid-cols-2 gap-24 max-md:grid-cols-1">
        {([1, 2] as const).map((id, index) => (
          <Reveal key={id} as="li" index={index}>
            <div
              data-education
              className="flex h-full items-start gap-16 rounded-cards border border-line bg-surface p-24 max-sm:p-16"
            >
              <span className="inline-flex size-44 shrink-0 items-center justify-center rounded-full bg-accent-wash text-accent-text">
                <Icon name="graduation-cap" size={20} />
              </span>
              <div>
                <h3 className="font-semibold">{t.education[id].t}</h3>
                <p className="mt-4 text-body-md text-ink-muted">{t.education[id].s}</p>
                <p className="mt-8 inline-flex items-center gap-4 text-meta font-medium text-accent-text">
                  <Icon name="clock" />
                  <span>{t.education[id].when}</span>
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
      <Reveal index={2} className="mt-24">
        <p data-languages className="inline-flex items-center gap-8 text-body-md">
          <span className="text-accent-text">
            <Icon name="languages" size={20} />
          </span>
          <span className="font-medium">{t.stack.languages.t}</span>
          <span className="text-ink-muted">{t.stack.languages.b}</span>
        </p>
      </Reveal>
    </Section>
  );
}
