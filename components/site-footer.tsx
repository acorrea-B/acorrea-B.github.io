import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon } from './icon';
import { pageColumn } from './site-header';

const footerLink =
  'inline-flex min-h-44 items-center gap-8 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/** Public footer: copyright and the shortcuts a reader needs at the end of the page. */
export function SiteFooter({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <footer className="border-t border-line">
      <div
        className={`${pageColumn} flex flex-wrap items-center justify-between gap-16 py-24 text-meta text-ink-muted`}
      >
        <p>{t.footer.copy.replace('{year}', String(new Date().getFullYear()))}</p>
        <div className="flex flex-wrap items-center gap-x-24 gap-y-4">
          <a href={`/${lang}/`} className={`${footerLink} font-mono`}>
            <Icon name="globe" />
            {t.footer.domain}
          </a>
          <a href={`/${lang}/#projects`} className={footerLink}>
            <Icon name="folder-git-2" />
            {t.nav.projects}
          </a>
          <a href={`/${lang}/#contact`} className={footerLink}>
            <Icon name="send" />
            {t.nav.contact}
          </a>
        </div>
      </div>
    </footer>
  );
}
