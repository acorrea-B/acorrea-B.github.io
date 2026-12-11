import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';

import { content } from '../lib/content';
import { langs } from './helpers';

/** Same shapes as content.spec.ts without the bare 10-digit run, which hashes and chunk ids hit. */
const outDir = join(process.cwd(), 'out');
const phonePattern =
  /\+\d[\d\s().-]{7,}\d|\(\d{2,4}\)[\s.-]?\d{3,4}[\s.-]?\d{3,4}|\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b|\btel:|\b\d{3}[\s.-]\d{3}[\s.-]\d{2}[\s.-]\d{2}\b/i;

const outFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? outFiles(join(dir, e.name)) : [join(dir, e.name)],
  );

const origin = 'https://acorrea-b.com';

test.describe('seo-structured-data@1.1.0 built head (tests 3, 6, 8)', () => {
  for (const lang of langs) {
    test(`/${lang}/ carries canonical, hreflang, Open Graph and Twitter tags`, async ({ page }) => {
      await page.goto(`/${lang}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${origin}/${lang}/`,
      );
      const alternates = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((els) =>
          els.map((el) => [el.getAttribute('hreflang'), el.getAttribute('href')]),
        );
      expect(alternates.sort()).toEqual(
        [
          ['en', `${origin}/en/`],
          ['es', `${origin}/es/`],
          ['x-default', `${origin}/en/`],
        ].sort(),
      );

      const meta = (key: string) =>
        page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();
      for (const key of [
        'og:title',
        'og:description',
        'og:url',
        'og:type',
        'og:locale',
        'twitter:card',
        'twitter:title',
        'twitter:description',
      ]) {
        await expect(meta(key), key).toHaveAttribute('content', /.+/);
      }
      await expect(meta('og:type')).toHaveAttribute('content', 'website');
      await expect(meta('og:url')).toHaveAttribute('content', `${origin}/${lang}/`);
      await expect(meta('og:locale')).toHaveAttribute('content', lang === 'en' ? 'en_US' : 'es_CO');
      await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image');

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /^index, follow/,
      );
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    });
  }

  test('sitemap.xml lists exactly the two locale URLs and robots.txt points to it', async ({
    request,
  }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(locs).toEqual([`${origin}/en/`, `${origin}/es/`]);

    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  test('an unknown locale segment is not built', async ({ request }) => {
    expect((await request.get('/fr/')).status()).toBe(404);
  });

  test('the head holds no email and no phone', async ({ page }) => {
    for (const lang of langs) {
      await page.goto(`/${lang}/`);
      const head = await page.evaluate(() =>
        [...document.head.querySelectorAll('meta, link')].map((el) => el.outerHTML).join('\n'),
      );
      expect(head).not.toMatch(/@gmail|aljyque95|mailto:|tel:/i);
      expect(head).not.toMatch(/\+?\d[\d\s().-]{8,}\d/);
    }
  });
});

test.describe('no contact data in structured data, meta or text files (C1)', () => {
  test('every ld+json block, every meta content and every out/**/*.txt is clean', () => {
    const files = outFiles(outDir);
    const html = files.filter((f) => f.endsWith('.html'));
    expect(html.length).toBeGreaterThanOrEqual(2);

    const samples: Array<[string, string]> = [];
    for (const file of html) {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(
        /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
      )) {
        samples.push([`${file} ld+json`, m[1]]);
      }
      for (const m of text.matchAll(/<meta\b[^>]*>/g)) samples.push([`${file} meta`, m[0]]);
      // Any other inline script must be clean too; only the Next flight payload may carry the email.
      for (const m of text.matchAll(
        /<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g,
      )) {
        if (!m[1].includes('self.__next_f')) samples.push([`${file} inline script`, m[1]]);
      }
    }
    expect(samples.filter(([label]) => label.endsWith('ld+json')).length).toBeGreaterThanOrEqual(2);

    for (const [label, text] of samples) {
      expect(text.includes(content.contact.email), label).toBe(false);
      expect(/[\w.+-]+@[\w-]+\.[\w.]+/.test(text), label).toBe(false);
      expect(phonePattern.test(text), label).toBe(false);
    }

    // The flight payload files (out/**/*.txt) may hold the email, never a phone.
    for (const file of files.filter((f) => f.endsWith('.txt'))) {
      expect(phonePattern.test(readFileSync(file, 'utf8')), file).toBe(false);
    }
  });
});

const names = { en: 'Senior Backend Engineer', es: 'Ingeniero Backend Senior' } as const;

test.describe('seo-structured-data@1.1.0 built JSON-LD (tests 4, 5, 7)', () => {
  for (const lang of langs) {
    test(`/${lang}/ has one valid ld+json graph with no contact data`, async ({ page }) => {
      await page.goto(`/${lang}/`);
      const scripts = page.locator('script[type="application/ld+json"]');
      await expect(scripts).toHaveCount(1);
      const text = (await scripts.first().textContent()) ?? '';

      expect(text).not.toMatch(/[<>&]/);
      expect(text).not.toMatch(/@gmail|aljyque95/i);
      expect(text).not.toMatch(/\+?\d[\d\s().-]{8,}\d/);

      const data = JSON.parse(text) as {
        '@graph': Array<Record<string, unknown>>;
      };
      const person = data['@graph'].filter((n) => n['@type'] === 'Person');
      const site = data['@graph'].filter((n) => n['@type'] === 'WebSite');
      expect(data['@graph']).toHaveLength(2);
      expect(person).toHaveLength(1);
      expect(site).toHaveLength(1);
      expect(person[0]).toMatchObject({
        '@id': `${origin}/${lang}/#person`,
        name: 'Janier Alejandro Banguera Correa',
        jobTitle: names[lang],
        sameAs: [
          'https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/',
          'https://github.com/acorrea-B',
          'https://himalayas.app/@alejandrobcorrea',
        ],
      });
      expect(site[0]).toMatchObject({
        '@id': `${origin}/${lang}/#website`,
        publisher: { '@id': `${origin}/${lang}/#person` },
        inLanguage: lang,
      });
      const keys = new Set<string>();
      JSON.stringify(data, (key, value: unknown) => (keys.add(key), value));
      expect(keys.has('telephone')).toBe(false);
      expect(keys.has('email')).toBe(false);
    });
  }
});
