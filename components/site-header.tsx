import { getDictionary, locales, type Locale } from '@/lib/i18n';

import { Icon, type IconName } from './icon';
import { SchemeToggle } from './scheme-toggle';

/** Sections of the one-page portfolio, in reading order; the content lands in later PRs. */
export const sections = [
  { id: 'experience', icon: 'briefcase' },
  { id: 'projects', icon: 'folder-git-2' },
  { id: 'stack', icon: 'layers' },
  { id: 'education', icon: 'graduation-cap' },
  { id: 'about', icon: 'user' },
  { id: 'contact', icon: 'send' },
] as const satisfies readonly { id: string; icon: IconName }[];

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/** Max-width page column shared by header, content and footer. */
export const pageColumn = 'mx-auto w-full max-w-page px-24 max-sm:px-16';

/** Section link: icon only below md (the name stays for assistive technology), icon and text above. */
const navLink = `inline-flex min-h-44 min-w-44 items-center justify-center gap-8 rounded-buttons px-12 text-body-md text-ink-muted transition-colors duration-(--duration-short) ease-(--ease-standard) hover:text-ink ${focusRing}`;

/** Language link: short code, filled when it is the current language (also aria-current). */
const languageLink = `inline-flex min-h-44 min-w-44 items-center justify-center rounded-buttons px-8 text-meta font-medium text-ink-muted transition-colors duration-(--duration-short) ease-(--ease-standard) hover:text-ink aria-[current=page]:bg-action aria-[current=page]:text-action-fg ${focusRing}`;

/** Public header: brand, icon navigation, language links and the scheme toggle. */
export function SiteHeader({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <header className="border-b border-line">
      <div
        className={`${pageColumn} flex flex-wrap items-center justify-between gap-x-24 gap-y-8 py-12`}
      >
        <a
          href={`/${lang}/`}
          className={`inline-flex min-h-44 items-center rounded-buttons text-ink ${focusRing}`}
        >
          <span className="font-serif text-title-sm font-semibold">{t.brand.name}</span>
        </a>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-8">
          <nav aria-label={t.nav.label} className="flex flex-wrap items-center gap-4">
            {sections.map(({ id, icon }) => (
              <a key={id} href={`/${lang}/#${id}`} title={t.nav[id]} className={navLink}>
                <Icon name={icon} />
                <span className="max-md:sr-only">{t.nav[id]}</span>
              </a>
            ))}
          </nav>
          <nav
            aria-label={t.language.label}
            className="flex items-center gap-4 rounded-buttons border border-line-strong p-4"
          >
            <span className="px-4 text-ink-muted">
              <Icon name="languages" />
            </span>
            {locales.map((locale) => (
              <a
                key={locale}
                href={`/${locale}/`}
                lang={locale}
                aria-label={t.language[locale]}
                aria-current={locale === lang ? 'page' : undefined}
                className={languageLink}
              >
                {t.language.short[locale]}
              </a>
            ))}
          </nav>
          <SchemeToggle labels={t.scheme} />
        </div>
      </div>
    </header>
  );
}
