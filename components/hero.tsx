import type { CSSProperties } from 'react';

import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon } from './icon';
import { Reveal } from './reveal';
import { buttonGhost, buttonPrimary } from './styles';

/**
 * Hero entrance: a rise on load, staggered. Under reduced motion it plays the 160ms fade instead
 * (--enter-y and --stagger-step are 0 there). It is plain CSS, so it also runs without JavaScript
 * and ends fully visible either way.
 */
const rise = 'animate-hero-rise motion-reduce:animate-fade-in';

/** The stagger delay follows the animation shorthand, so it is set inline like in Reveal. */
const riseStyle = (index: number): CSSProperties =>
  ({
    '--i': index,
    animationDelay: 'calc(var(--stagger-step) * min(var(--i), var(--stagger-max)))',
  }) as CSSProperties;

const stats = [1, 2, 3] as const;

/**
 * Landing hero: availability, full name, role, location, lead, the two calls to action and the
 * three headline numbers. Text only (no photo, watermark or monogram); every string comes from
 * the dictionary and the section is labelled by its h1.
 */
export function Hero({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <section
      data-hero
      aria-labelledby="hero-title"
      className="mx-auto grid w-full max-w-page grid-cols-[1fr_320px] items-center gap-48 px-24 py-64 max-lg:grid-cols-1 max-lg:gap-32 max-md:py-48 max-sm:px-16 max-sm:py-32"
    >
      <div>
        <p
          data-hero-rise
          style={riseStyle(0)}
          className={`inline-flex items-center gap-8 rounded-tags bg-success-wash px-16 py-4 text-label font-medium text-success-text ${rise}`}
        >
          <Icon name="circle-check" />
          <span>{t.hero.available}</span>
        </p>
        <h1
          id="hero-title"
          data-hero-rise
          style={riseStyle(1)}
          className={`mt-24 font-serif text-display font-semibold max-md:text-heading-sm ${rise}`}
        >
          {t.hero.name}
        </h1>
        <p
          data-hero-rise
          data-hero-role
          style={riseStyle(2)}
          className={`mt-12 font-serif text-subheading text-accent-text ${rise}`}
        >
          {t.hero.role}
        </p>
        <p
          data-hero-rise
          data-hero-location
          style={riseStyle(2)}
          className={`mt-8 inline-flex items-center gap-8 text-meta text-ink-muted ${rise}`}
        >
          <Icon name="map-pin" />
          <span>{t.hero.location}</span>
        </p>
        <p
          data-hero-rise
          data-hero-lead
          style={riseStyle(3)}
          className={`mt-16 max-w-[56ch] text-body-lg text-ink-muted ${rise}`}
        >
          {t.hero.lead}
        </p>
        <div
          data-hero-rise
          style={riseStyle(4)}
          className={`mt-32 flex flex-wrap items-center gap-12 max-sm:flex-col max-sm:items-stretch ${rise}`}
        >
          <a href="#contact" className={buttonPrimary}>
            <span>{t.cta.contact}</span>
            <Icon name="mail" />
          </a>
          <a href="#projects" className={buttonGhost}>
            <span>{t.cta.projects}</span>
            <Icon name="arrow-right" />
          </a>
        </div>
      </div>
      <ul className="flex flex-col gap-12 max-lg:grid max-lg:grid-cols-3 max-sm:grid-cols-1">
        {stats.map((n, index) => (
          <Reveal
            key={n}
            as="li"
            index={index}
            className="rounded-cards border border-line bg-surface p-20"
          >
            <p className="font-serif text-heading-sm font-semibold text-accent-text">
              {t.hero.stat[n].v}
            </p>
            <p className="mt-4 text-body-md text-ink-muted">{t.hero.stat[n].l}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
