import { expect, test } from '@playwright/test';

import { langs } from './helpers';

test.describe('static Open Graph and Twitter images (S3)', () => {
  for (const lang of langs) {
    test(`/${lang}/ points og:image and twitter:image at a built 1200x630 PNG`, async ({
      page,
      request,
    }) => {
      await page.goto(`/${lang}/`);
      const prop = (key: string) =>
        page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();

      const ogImage = (await prop('og:image').getAttribute('content')) ?? '';
      const twitterImage = (await prop('twitter:image').getAttribute('content')) ?? '';
      expect(ogImage).toBe(`https://acorrea-b.com/${lang}/og.png`);
      expect(twitterImage).toBe(ogImage);
      await expect(prop('og:image:width')).toHaveAttribute('content', '1200');
      await expect(prop('og:image:height')).toHaveAttribute('content', '630');
      await expect(prop('og:image:alt')).toHaveAttribute('content', /Janier Alejandro Banguera/);
      await expect(prop('twitter:card')).toHaveAttribute('content', 'summary_large_image');

      // The URL is absolute on the public origin; the same file is served locally by path.
      const response = await request.get(new URL(ogImage).pathname);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('image/png');
      const bytes = await response.body();
      expect([...bytes.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      expect(bytes.readUInt32BE(16)).toBe(1200);
      expect(bytes.readUInt32BE(20)).toBe(630);
    });
  }

  test('the two locales ship different images', async ({ request }) => {
    const bodies = await Promise.all(
      langs.map(async (lang) => {
        const html = await (await request.get(`/${lang}/`)).text();
        const url = /property="og:image" content="([^"]+)"/.exec(html)?.[1] ?? '';
        return (await request.get(new URL(url).pathname)).body();
      }),
    );
    expect(bodies[0].equals(bodies[1])).toBe(false);
  });
});
