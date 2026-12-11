import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';

import { Experience } from './experience';

describe('Experience', () => {
  for (const lang of locales) {
    it(`renders the ${lang} section with its anchor, capabilities and timeline title`, () => {
      const t = getDictionary(lang);
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(<Experience lang={lang} />);

      const section = host.querySelector('section');
      expect(section?.id).toBe('experience');
      expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
      expect(host.querySelector('h2')?.textContent).toBe(t.experience.title);
      expect(host.textContent).toContain(t.experience.eyebrow);

      const capabilities = [...host.querySelectorAll('[data-capability]')];
      expect(capabilities.map((c) => c.querySelector('h3')?.textContent)).toEqual([
        t.experience[1].t,
        t.experience[2].t,
        t.experience[3].t,
      ]);
      expect(host.textContent).toContain(t.timeline.title);
      expect(host.querySelectorAll('[data-tl-item]')).toHaveLength(4);
    });
  }
});
