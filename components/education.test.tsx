import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';

import { Education } from './education';

describe('Education', () => {
  for (const lang of locales) {
    it(`renders the ${lang} section with its anchor, both entries and the languages line`, () => {
      const t = getDictionary(lang);
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(<Education lang={lang} />);

      const section = host.querySelector('section');
      expect(section?.id).toBe('education');
      expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
      expect(host.querySelector('h2')?.textContent).toBe(t.education.title);
      expect(host.textContent).toContain(t.education.eyebrow);

      const entries = [...host.querySelectorAll('[data-education]')];
      expect(entries).toHaveLength(2);
      entries.forEach((entry, index) => {
        const text = t.education[(index + 1) as 1 | 2];
        expect(entry.querySelector('h3')?.textContent).toBe(text.t);
        expect(entry.textContent).toContain(text.s);
        expect(entry.textContent).toContain(text.when);
      });
      expect(host.querySelector('[data-languages]')?.textContent).toContain(t.stack.languages.t);
      expect(host.querySelector('[data-languages]')?.textContent).toContain(t.stack.languages.b);
    });
  }

  it('keeps every icon decorative', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<Education lang="en" />);
    for (const svg of host.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
