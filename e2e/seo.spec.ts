import { expect, test } from '@playwright/test';

import { langs } from './helpers';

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
      await expect(meta('twitter:card')).toHaveAttribute('content', 'summary');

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
