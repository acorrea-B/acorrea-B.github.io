import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { content } from '@/lib/content';
import { getDictionary, locales } from '@/lib/i18n';
import { buildJsonLd } from '@/lib/seo';

import { JsonLd, escapeJsonLd } from './json-ld';

const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);

describe('escapeJsonLd (seo-structured-data@1.1.0 test 5)', () => {
  const hostile = { a: `</script><b> & ${LS}${PS}` };
  const escaped = escapeJsonLd(JSON.stringify(hostile));

  it('leaves none of the five raw characters', () => {
    for (const raw of ['<', '>', '&', LS, PS]) expect(escaped).not.toContain(raw);
  });

  it('writes each replacement sequence and round-trips through JSON.parse', () => {
    for (const seq of ['\\u003c', '\\u003e', '\\u0026', '\\u2028', '\\u2029']) {
      expect(escaped).toContain(seq);
    }
    expect(JSON.parse(escaped)).toEqual(hostile);
  });
});

describe('buildJsonLd (tests 4 and 7)', () => {
  for (const lang of locales) {
    it(`builds one Person and one WebSite for ${lang}`, () => {
      const graph = buildJsonLd(lang);
      expect(graph['@context']).toBe('https://schema.org');
      const types = graph['@graph'].map((node) => node['@type']).sort();
      expect(types).toEqual(['Person', 'WebSite']);

      const person = graph['@graph'].find((n) => n['@type'] === 'Person');
      const site = graph['@graph'].find((n) => n['@type'] === 'WebSite');
      expect(person).toMatchObject({
        '@id': `https://acorrea-b.com/${lang}/#person`,
        name: 'Janier Alejandro Banguera Correa',
        jobTitle: getDictionary(lang).meta.jobTitle,
        url: `https://acorrea-b.com/${lang}/`,
        sameAs: content.contact.links.map((link) => link.url),
        knowsAbout: ['Python', 'Serverless AWS', 'Payments', 'Fintech', 'AI harness engineering'],
      });
      expect(site).toMatchObject({
        '@id': `https://acorrea-b.com/${lang}/#website`,
        url: `https://acorrea-b.com/${lang}/`,
        name: 'Janier Alejandro Banguera Correa',
        inLanguage: lang,
        publisher: { '@id': `https://acorrea-b.com/${lang}/#person` },
      });
    });

    it(`has no forbidden key or contact data for ${lang}`, () => {
      const text = JSON.stringify(buildJsonLd(lang));
      for (const key of ['telephone', 'email', 'address', 'birthDate', 'image']) {
        expect(text).not.toContain(`"${key}"`);
      }
      expect(text).not.toContain(content.contact.email);
      expect(text).not.toContain('@gmail');
    });
  }
});

describe('JsonLd component', () => {
  it('renders one ld+json script whose text parses and has no raw <, > or &', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<JsonLd data={{ note: '</script><b> & x' }} />);
    const script = host.querySelector('script[type="application/ld+json"]');
    expect(host.querySelectorAll('script')).toHaveLength(1);
    expect(script?.textContent).not.toMatch(/[<>&]/);
    expect(JSON.parse(script?.textContent ?? '')).toEqual({ note: '</script><b> & x' });
  });
});
