import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { content } from '@/lib/content';
import { getDictionary, locales } from '@/lib/i18n';

import { Contact } from './contact';

const render = (lang: (typeof locales)[number]) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(<Contact lang={lang} />);
  return host;
};

describe('Contact', () => {
  for (const lang of locales) {
    it(`renders the ${lang} section with its anchor, title and lead`, () => {
      const t = getDictionary(lang);
      const host = render(lang);
      const section = host.querySelector('section');
      expect(section?.id).toBe('contact');
      expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
      expect(host.querySelector('h2')?.textContent).toBe(t.contact.title);
      expect(host.textContent).toContain(t.contact.lead);
    });

    it(`links the email, LinkedIn, GitHub and Himalayas, and nothing else (${lang})`, () => {
      const t = getDictionary(lang);
      const links = [...render(lang).querySelectorAll<HTMLAnchorElement>('a')];
      expect(links.map((a) => a.getAttribute('href'))).toEqual([
        `mailto:${content.contact.email}`,
        ...content.contact.links.map((l) => l.url),
      ]);
      expect(links[0]!.textContent).toContain(content.contact.email);
      expect(links[0]!.textContent).toContain(t.contact.email);
      for (const [index, kind] of (['linkedin', 'github', 'himalayas'] as const).entries()) {
        const link = links[index + 1]!;
        expect(link.textContent).toContain(t.contact[kind]);
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        expect(link.textContent).toContain(t.projects.newtab);
      }
    });
  }

  it('never shows a phone or a tel: link, and no CV control while cv is null', () => {
    expect(content.cv).toBeNull();
    for (const lang of locales) {
      const host = render(lang);
      expect(host.innerHTML).not.toMatch(/tel:/i);
      expect(host.textContent).not.toMatch(/\+?\d[\d\s().-]{8,}\d/);
      expect(host.querySelector('a[href$=".pdf"], button')).toBeNull();
      expect(host.textContent).not.toContain(getDictionary(lang).contact.cv);
    }
  });

  it('keeps every icon decorative', () => {
    for (const svg of render('en').querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
