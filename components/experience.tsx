import { timelineItems } from '@/lib/content/timeline';
import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon, type IconName } from './icon';
import { Reveal } from './reveal';
import { pageColumn } from './site-header';
import { eyebrow } from './styles';
import { Timeline } from './timeline';

/** What-I-do cards, in dictionary order (experience.1..3). */
const capabilities = [
  { id: 1, icon: 'credit-card' },
  { id: 2, icon: 'cloud' },
  { id: 3, icon: 'cpu' },
] as const satisfies readonly { id: 1 | 2 | 3; icon: IconName }[];

/**
 * Experience section (#experience): the three areas of work and the interactive timeline of
 * roles. The section is labelled by its h2; the timeline has its own h3.
 */
export function Experience({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className={`${pageColumn} scroll-mt-24 pb-section max-md:pb-64 max-sm:pb-48`}
    >
      <p className={eyebrow}>
        <span className="text-accent-text">
          <Icon name="briefcase" />
        </span>
        <span>{t.experience.eyebrow}</span>
      </p>
      <h2
        id="experience-title"
        className="mt-8 font-serif text-heading-sm font-semibold max-sm:text-subheading"
      >
        {t.experience.title}
      </h2>

      <ul className="mt-24 grid grid-cols-3 gap-24 max-lg:grid-cols-1">
        {capabilities.map(({ id, icon }, index) => (
          <Reveal
            key={id}
            as="li"
            index={index}
            className="rounded-feature-card border border-line bg-surface p-24"
          >
            <div
              data-capability
              className="sm:max-lg:grid sm:max-lg:grid-cols-[44px_1fr] sm:max-lg:gap-x-16"
            >
              <span className="inline-flex size-44 items-center justify-center rounded-full bg-accent-wash text-accent-text sm:max-lg:row-span-2">
                <Icon name={icon} size={20} />
              </span>
              <h3 className="mt-16 text-title-sm font-semibold sm:max-lg:mt-0">
                {t.experience[id].t}
              </h3>
              <p className="mt-8 text-body-md text-ink-muted sm:max-lg:mt-4">
                {t.experience[id].b}
              </p>
            </div>
          </Reveal>
        ))}
      </ul>

      <div className="mt-48">
        <Timeline
          items={timelineItems(t)}
          labels={{ expand: t.timeline.expand, collapse: t.timeline.collapse }}
          heading={
            <h3 className="flex items-center gap-8 text-title-sm font-semibold">
              <span className="text-accent-text">
                <Icon name="building-2" size={20} />
              </span>
              <span>{t.timeline.title}</span>
            </h3>
          }
        />
      </div>
    </section>
  );
}
