import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';

import { About } from './about';

describe('About', () => {
  for (const lang of locales) {
    it(`renders the ${lang} section with its anchor, title and body text`, () => {
      const t = getDictionary(lang);
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(<About lang={lang} />);

      const section = host.querySelector('section');
      expect(section?.id).toBe('about');
      expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
      expect(host.querySelector('h2')?.textContent).toBe(t.about.title);
      expect(host.textContent).toContain(t.about.eyebrow);
      expect(host.querySelector('[data-about-body]')?.textContent).toBe(t.about.body);
      for (const svg of host.querySelectorAll('svg')) {
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }
    });
  }
});
