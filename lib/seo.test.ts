import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';
import { buildMetadata, localeUrl, siteOrigin } from '@/lib/seo';

describe('seo-structured-data@1.1.0 metadata (tests 1 and 2)', () => {
  it('keeps title and description within the limits and different per locale', () => {
    for (const lang of locales) {
      const { title, description } = getDictionary(lang).meta;
      expect(title.length).toBeGreaterThan(0);
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeGreaterThan(0);
      expect(description.length).toBeLessThanOrEqual(155);
    }
    expect(getDictionary('en').meta.title).not.toBe(getDictionary('es').meta.title);
    expect(getDictionary('en').meta.description).not.toBe(getDictionary('es').meta.description);
  });

  it('uses the contract wording and job titles', () => {
    expect(getDictionary('en').meta.title).toBe(
      'Janier Alejandro Banguera Correa | Senior Backend Engineer',
    );
    expect(getDictionary('es').meta.title).toBe(
      'Janier Alejandro Banguera Correa | Ingeniero Backend Senior',
    );
    expect(getDictionary('en').meta.jobTitle).toBe('Senior Backend Engineer');
    expect(getDictionary('es').meta.jobTitle).toBe('Ingeniero Backend Senior');
  });

  it('builds absolute, self-referencing canonical URLs ending in a slash', () => {
    expect(siteOrigin).toBe('https://acorrea-b.com');
    for (const lang of locales) {
      const metadata = buildMetadata(lang);
      expect(metadata.alternates?.canonical).toBe(`https://acorrea-b.com/${lang}/`);
      expect(localeUrl(lang)).toBe(`https://acorrea-b.com/${lang}/`);
    }
  });

  it('emits the same hreflang set on both pages, x-default being English', () => {
    for (const lang of locales) {
      expect(buildMetadata(lang).alternates?.languages).toEqual({
        en: 'https://acorrea-b.com/en/',
        es: 'https://acorrea-b.com/es/',
        'x-default': 'https://acorrea-b.com/en/',
      });
    }
  });

  it('fills Open Graph and Twitter from the dictionary, with no image and no noindex', () => {
    for (const lang of locales) {
      const { meta, brand } = getDictionary(lang);
      const metadata = buildMetadata(lang);
      expect(String(metadata.metadataBase)).toBe('https://acorrea-b.com/');
      expect(metadata.openGraph).toMatchObject({
        type: 'website',
        siteName: brand.name,
        title: meta.title,
        description: meta.description,
        url: `https://acorrea-b.com/${lang}/`,
        locale: lang === 'en' ? 'en_US' : 'es_CO',
        alternateLocale: [lang === 'en' ? 'es_CO' : 'en_US'],
        images: [
          {
            url: `/${lang}/og.png`,
            width: 1200,
            height: 630,
            alt: `${brand.name}, ${meta.jobTitle}`,
          },
        ],
      });
      expect(metadata.twitter).toMatchObject({
        card: 'summary_large_image',
        title: meta.title,
        description: meta.description,
        images: [{ url: `/${lang}/og.png`, alt: `${brand.name}, ${meta.jobTitle}` }],
      });
      expect(metadata.robots).toEqual({ index: true, follow: true });
    }
  });
});
