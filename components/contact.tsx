import { content } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon, type IconName } from './icon';
import { Section } from './section';
import { buttonGhost, buttonPrimary } from './styles';

/** Icon of each external profile, keyed by the data module's link kind. */
const profileIcons = {
  linkedin: 'linkedin',
  github: 'github',
  himalayas: 'globe',
} as const satisfies Record<(typeof content.contact.links)[number]['kind'], IconName>;

/**
 * Contact section (#contact): the one public email (a mailto link, from the data module), the
 * three profile links, and a CV link only once the data module has a PDF (cv is null until the
 * operator supplies it, so no CV control exists). There is no phone and no tel: link.
 */
export function Contact({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <Section
      id="contact"
      icon="send"
      eyebrowText={t.contact.eyebrow}
      title={t.contact.title}
      layout="framed"
    >
      <p className="mt-12 text-body-lg text-ink-muted">{t.contact.lead}</p>
      <div className="mt-32 flex flex-wrap gap-12 max-sm:flex-col max-sm:items-stretch">
        <a href={`mailto:${content.contact.email}`} className={buttonPrimary}>
          <Icon name="mail" />
          <span>
            <span className="sr-only">{t.contact.email}: </span>
            {content.contact.email}
          </span>
        </a>
        {content.cv && (
          <a href={content.cv.href} download className={buttonGhost}>
            <Icon name="file-down" />
            <span>{t.contact.cv}</span>
          </a>
        )}
      </div>
      <div className="mt-12 flex flex-wrap gap-12 max-sm:flex-col max-sm:items-stretch">
        {content.contact.links.map((link) => (
          <a
            key={link.kind}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonGhost}
          >
            <Icon name={profileIcons[link.kind]} />
            <span>{t.contact[link.kind]}</span>
            <span className="sr-only">{t.projects.newtab}</span>
            <span className="text-ink-muted">
              <Icon name="arrow-up-right" />
            </span>
          </a>
        ))}
      </div>
    </Section>
  );
}
