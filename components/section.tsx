import type { ReactNode } from 'react';

import { Icon, type IconName } from './icon';
import { Reveal } from './reveal';
import { pageColumn } from './site-header';
import { eyebrow } from './styles';

/**
 * A landing-page section: the anchor target of a header nav link, labelled by its h2, with the
 * shared eyebrow and title. `scroll-mt-24` keeps the heading clear of the sticky header.
 *
 * Layouts: `stack` puts the content under the heading; `split` puts the heading in a narrow left
 * column and the content on the right (stacked on small screens); `framed` wraps heading and
 * content in one raised card.
 */
export function Section({
  id,
  icon,
  eyebrowText,
  title,
  children,
  layout = 'stack',
}: {
  id: string;
  icon: IconName;
  eyebrowText: string;
  title: string;
  children: ReactNode;
  layout?: 'stack' | 'split' | 'framed';
}) {
  const heading = (
    <>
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
    </>
  );

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${pageColumn} scroll-mt-24 pb-section max-md:pb-64 max-sm:pb-48`}
    >
      {layout === 'split' ? (
        <div className="grid grid-cols-[1fr_2fr] gap-48 max-md:grid-cols-1 max-md:gap-16">
          <div>{heading}</div>
          <div>{children}</div>
        </div>
      ) : layout === 'framed' ? (
        <Reveal className="rounded-feature-card bg-surface-2 p-48 max-sm:p-24">
          <div className="max-w-[56ch]">
            {heading}
            {children}
          </div>
        </Reveal>
      ) : (
        <>
          {heading}
          {children}
        </>
      )}
    </section>
  );
}
