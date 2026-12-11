import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { content } from '@/lib/content';
import { getDictionary, locales } from '@/lib/i18n';

import { Projects } from './projects';

const render = (lang: (typeof locales)[number]) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(<Projects lang={lang} />);
  return host;
};

describe('Projects (contract test 11)', () => {
  for (const lang of locales) {
    it(`renders the ${lang} section with two project cards plus the More soon card`, () => {
      const t = getDictionary(lang);
      const host = render(lang);

      const section = host.querySelector('section');
      expect(section?.id).toBe('projects');
      expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
      expect(host.querySelector('h2')?.textContent).toBe(t.projects.selected.title);
      expect(host.textContent).toContain(t.projects.selected.eyebrow);

      expect(host.querySelectorAll('section > ul > li')).toHaveLength(3);
      expect(host.querySelectorAll('[data-project]')).toHaveLength(2);
      expect(host.querySelectorAll('[data-project-soon]')).toHaveLength(1);
      expect(host.querySelector('[data-project-soon]')?.textContent).toContain(t.projects.soon.t);
      expect(host.querySelector('[data-project-soon]')?.textContent).toContain(t.projects.soon.b);
      expect([...host.querySelectorAll('[data-project] h3')].map((h) => h.textContent)).toEqual([
        t.projects[1].t,
        t.projects[2].t,
      ]);
    });

    it(`links only the project with a public URL, opening in a new tab (${lang})`, () => {
      const t = getDictionary(lang);
      const host = render(lang);
      const links = [...host.querySelectorAll<HTMLAnchorElement>('[data-project] a')];
      expect(links).toHaveLength(1);
      const link = links[0]!;
      expect(link.href).toBe(content.projects[0].url);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.textContent).toContain('profile.acorrea-b.com');
      expect(link.textContent).toContain(t.projects.newtab);
      expect(link.querySelector('h3')?.textContent).toBe(t.projects[1].t);
      // The accessible name is "title, domain (opens in a new tab)", not the whole card text.
      const names = link
        .getAttribute('aria-labelledby')!
        .split(' ')
        .map((id) => host.querySelector(`#${id}`)?.textContent);
      expect(names).toEqual([t.projects[1].t, 'profile.acorrea-b.com', t.projects.newtab]);

      const unlinked = host.querySelectorAll('[data-project]')[1]!;
      expect(unlinked.querySelector('a')).toBeNull();
      expect(unlinked.textContent).toContain(t.projects.nolink);
    });
  }

  it('resolves the translatable chip term per locale and keeps proper nouns', () => {
    expect(render('en').querySelectorAll('[data-project]')[1]?.textContent).toContain(
      'Multi-agent',
    );
    const es = render('es');
    expect(es.textContent).toContain('Multiagente');
    expect(es.textContent).toContain('Rust (Axum)');
  });

  it('keeps every icon decorative and the list named', () => {
    const host = render('en');
    for (const svg of host.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
    expect(host.querySelector('ul')?.getAttribute('aria-label')).toBe(
      getDictionary('en').nav.projects,
    );
  });
});
