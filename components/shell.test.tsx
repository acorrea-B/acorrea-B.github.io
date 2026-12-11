import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';
import {
  applyScheme,
  chooseScheme,
  getSchemeSnapshot,
  readScheme,
  schemeInitScript,
  schemeKey,
  schemes,
  type Scheme,
} from '@/lib/scheme';

import { Icon, iconNames } from './icon';
import { SchemeToggle } from './scheme-toggle';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Parses server markup into a detached document fragment for queries. */
function parse(markup: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = markup;
  return host;
}

describe('Icon', () => {
  it('renders every icon as a decorative, unfocusable svg with no new dependency', () => {
    for (const name of iconNames) {
      const svg = parse(renderToStaticMarkup(<Icon name={name} />)).querySelector('svg');
      expect(svg?.getAttribute('aria-hidden'), name).toBe('true');
      expect(svg?.getAttribute('focusable'), name).toBe('false');
      expect(svg?.childElementCount, name).toBeGreaterThan(0);
    }
  });

  it('maps the size to a complete class name', () => {
    const svg = parse(renderToStaticMarkup(<Icon name="sun" size={20} />)).querySelector('svg');
    expect(svg?.getAttribute('class')).toContain('size-20');
  });
});

describe('SiteHeader', () => {
  for (const lang of locales) {
    it(`renders the ${lang} landmarks, links and language switch from the dictionary`, () => {
      const t = getDictionary(lang);
      const root = parse(renderToStaticMarkup(<SiteHeader lang={lang} />));

      expect(root.querySelector('header')).not.toBeNull();
      const main = root.querySelector(`nav[aria-label="${t.nav.label}"]`);
      const hrefs = [...(main?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href'));
      expect(hrefs).toEqual(
        ['experience', 'projects', 'stack', 'education', 'about', 'contact'].map(
          (id) => `/${lang}/#${id}`,
        ),
      );
      expect(main?.textContent).toContain(t.nav.experience);

      const language = root.querySelector(`nav[aria-label="${t.language.label}"]`);
      const links = [...(language?.querySelectorAll('a') ?? [])];
      expect(links.map((a) => a.getAttribute('href'))).toEqual(['/en/', '/es/']);
      expect(links.map((a) => a.getAttribute('lang'))).toEqual(['en', 'es']);
      expect(links.map((a) => a.getAttribute('aria-current'))).toEqual(
        locales.map((locale) => (locale === lang ? 'page' : null)),
      );
      expect(links.map((a) => a.getAttribute('aria-label'))).toEqual([
        t.language.en,
        t.language.es,
      ]);
      expect(
        root.querySelector(`[role="radiogroup"][aria-label="${t.scheme.label}"]`),
      ).not.toBeNull();
    });
  }
});

describe('SiteFooter', () => {
  it('renders the contentinfo landmark with translated copy', () => {
    const t = getDictionary('es');
    const root = parse(renderToStaticMarkup(<SiteFooter lang="es" />));
    expect(root.querySelector('footer')?.textContent).toContain(
      t.footer.copy.replace('{year}', String(new Date().getFullYear())),
    );
    expect(root.querySelector('footer')?.textContent).toContain(t.nav.projects);
    expect(root.querySelector('a[href="/es/#contact"]')).not.toBeNull();
  });
});

describe('scheme storage', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-scheme');
    document.documentElement.classList.remove('js');
  });

  it('reads light and dark, and treats anything else, or a broken store, as system', () => {
    expect(readScheme(localStorage)).toBe('system');
    localStorage.setItem(schemeKey, 'dark');
    expect(readScheme(localStorage)).toBe('dark');
    localStorage.setItem(schemeKey, 'purple');
    expect(readScheme(localStorage)).toBe('system');
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readScheme(broken)).toBe('system');
  });

  it('applies a scheme to <html> and persists it; system removes both', () => {
    const root = document.documentElement;
    applyScheme(root, localStorage, 'light');
    expect(root.dataset.scheme).toBe('light');
    expect(localStorage.getItem(schemeKey)).toBe('light');
    applyScheme(root, localStorage, 'system');
    expect(root.hasAttribute('data-scheme')).toBe(false);
    expect(localStorage.getItem(schemeKey)).toBeNull();
  });

  it('still applies the scheme when storage throws', () => {
    const blocked = {
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    applyScheme(document.documentElement, blocked, 'dark');
    expect(document.documentElement.dataset.scheme).toBe('dark');
    applyScheme(document.documentElement, blocked, 'system');
    expect(document.documentElement.hasAttribute('data-scheme')).toBe(false);
  });

  it('the head script marks the page as js and restores a stored scheme before paint', () => {
    localStorage.setItem(schemeKey, 'dark');
    new Function(schemeInitScript)();
    expect(document.documentElement.classList.contains('js')).toBe(true);
    expect(document.documentElement.dataset.scheme).toBe('dark');
  });

  it('the head script leaves the OS in charge without a stored choice or with storage blocked', () => {
    new Function(schemeInitScript)();
    expect(document.documentElement.hasAttribute('data-scheme')).toBe(false);
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('blocked');
      },
    });
    try {
      new Function(schemeInitScript)();
      expect(document.documentElement.classList.contains('js')).toBe(true);
      expect(document.documentElement.hasAttribute('data-scheme')).toBe(false);
    } finally {
      if (original) Object.defineProperty(window, 'localStorage', original);
    }
  });

  it('the toggle store works with window.localStorage blocked', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('blocked');
      },
    });
    try {
      expect(getSchemeSnapshot()).toBe('system');
      chooseScheme('light');
      expect(document.documentElement.dataset.scheme).toBe('light');
      chooseScheme('system');
      expect(document.documentElement.hasAttribute('data-scheme')).toBe(false);
    } finally {
      if (original) Object.defineProperty(window, 'localStorage', original);
    }
  });
});

describe('SchemeToggle', () => {
  let container: HTMLDivElement;
  let root: Root;
  const labels = getDictionary('en').scheme;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-scheme');
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const radios = () => [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')];

  it('is a labelled radiogroup of system, light and dark with system selected by default', () => {
    act(() => root.render(<SchemeToggle labels={labels} />));
    expect(container.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe(
      labels.label,
    );
    expect(radios().map((r) => r.value)).toEqual([...schemes]);
    expect(radios().map((r) => r.checked)).toEqual([true, false, false]);
    expect(container.textContent).toContain(labels.dark);
  });

  it('reflects the stored choice after mounting', () => {
    localStorage.setItem(schemeKey, 'light');
    act(() => root.render(<SchemeToggle labels={labels} />));
    expect(radios().map((r) => r.checked)).toEqual([false, true, false]);
  });

  it('selecting a scheme applies and stores it; selecting system clears it', () => {
    act(() => root.render(<SchemeToggle labels={labels} />));
    const pick = (value: Scheme) =>
      act(() =>
        radios()
          .find((r) => r.value === value)
          ?.click(),
      );

    pick('dark');
    expect(document.documentElement.dataset.scheme).toBe('dark');
    expect(localStorage.getItem(schemeKey)).toBe('dark');
    expect(radios().map((r) => r.checked)).toEqual([false, false, true]);

    pick('system');
    expect(document.documentElement.hasAttribute('data-scheme')).toBe(false);
    expect(localStorage.getItem(schemeKey)).toBeNull();
  });

  it('follows a change made in another tab', () => {
    act(() => root.render(<SchemeToggle labels={labels} />));
    act(() => {
      localStorage.setItem(schemeKey, 'dark');
      window.dispatchEvent(new StorageEvent('storage', { key: schemeKey, newValue: 'dark' }));
    });
    expect(radios().map((r) => r.checked)).toEqual([false, false, true]);
    expect(document.documentElement.dataset.scheme).toBe('dark');

    act(() => {
      localStorage.removeItem(schemeKey);
      window.dispatchEvent(new StorageEvent('storage', { key: schemeKey, newValue: null }));
    });
    expect(radios().map((r) => r.checked)).toEqual([true, false, false]);
    expect(document.documentElement.hasAttribute('data-scheme')).toBe(false);
  });
});
