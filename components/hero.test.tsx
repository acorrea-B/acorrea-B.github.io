import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';

import { Hero } from './hero';

/** Parses server markup into a detached element for queries. */
function parse(markup: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = markup;
  return host;
}

describe('Hero', () => {
  for (const lang of locales) {
    it(`renders the ${lang} hero from the dictionary`, () => {
      const t = getDictionary(lang);
      const root = parse(renderToStaticMarkup(<Hero lang={lang} />));

      const h1 = root.querySelectorAll('h1');
      expect(h1).toHaveLength(1);
      expect(h1[0]?.textContent).toBe('Janier Alejandro Banguera Correa');
      for (const text of [t.hero.available, t.hero.role, t.hero.location, t.hero.lead]) {
        expect(root.textContent, text).toContain(text);
      }
      expect(root.textContent).not.toMatch(/\bAlex\b/i);
    });

    it(`renders the three ${lang} stats, keeping U+2212 in the minus`, () => {
      const t = getDictionary(lang);
      const items = [...parse(renderToStaticMarkup(<Hero lang={lang} />)).querySelectorAll('li')];
      expect(items.map((li) => li.textContent)).toEqual(
        [t.hero.stat[1], t.hero.stat[2], t.hero.stat[3]].map((s) => s.v + s.l),
      );
      expect(items[2]?.textContent).toContain('−99%');
    });

    it(`links the ${lang} calls to action to the contact and projects sections`, () => {
      const t = getDictionary(lang);
      const root = parse(renderToStaticMarkup(<Hero lang={lang} />));
      const contact = root.querySelector('a[href="#contact"]');
      const projects = root.querySelector('a[href="#projects"]');
      expect(contact?.textContent).toBe(t.cta.contact);
      expect(projects?.textContent).toBe(t.cta.projects);
    });
  }

  it('has no watermark, monogram, image or phone link', () => {
    const markup = renderToStaticMarkup(<Hero lang="en" />);
    expect(markup).not.toMatch(/watermark|monogram|<img|tel:/i);
  });

  it('labels the section by its heading and keeps icons decorative', () => {
    const root = parse(renderToStaticMarkup(<Hero lang="en" />));
    const section = root.querySelector('section');
    const h1 = root.querySelector('h1');
    expect(section?.getAttribute('aria-labelledby')).toBe(h1?.id);
    for (const svg of root.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('staggers the entrance items and reveals the stat cards on scroll', () => {
    const root = parse(renderToStaticMarkup(<Hero lang="en" />));
    expect(root.querySelectorAll('[data-hero-rise]').length).toBeGreaterThanOrEqual(5);
    expect(root.querySelectorAll('li[data-reveal]')).toHaveLength(3);
  });
});
