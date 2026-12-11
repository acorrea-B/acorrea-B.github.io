import type { ReactNode } from 'react';

import { Icon, type IconName } from './icon';
import { pageColumn } from './site-header';
import { eyebrow } from './styles';

/**
 * A landing-page section: the anchor target of a header nav link, labelled by its h2, with the
 * shared eyebrow and title. `scroll-mt-24` keeps the heading clear of the sticky header.
 */
export function Section({
  id,
  icon,
  eyebrowText,
  title,
  children,
  className = '',
}: {
  id: string;
  icon: IconName;
  eyebrowText: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${pageColumn} scroll-mt-24 pb-section max-md:pb-64 max-sm:pb-48 ${className}`}
    >
      <p className={eyebrow}>
        <span className="text-accent-text">
          <Icon name={icon} />
        </span>
        <span>{eyebrowText}</span>
      </p>
      <h2
        id={`${id}-title`}
        className="mt-8 font-serif text-heading-sm font-semibold max-sm:text-subheading"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
