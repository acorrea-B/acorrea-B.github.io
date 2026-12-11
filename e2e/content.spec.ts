import { expect, test } from '@playwright/test';

import { content } from '../lib/content';

/**
 * Phone shapes (portfolio-content-data test 5) plus the 3-3-2-2 grouping (CV-11). It is applied
 * to visible text and mailto:/tel: hrefs only, never to scripts or asset names, where hashes and
 * chunk ids are long digit runs that are not phone numbers.
 */
const phonePattern =
  /\+\d[\d\s().-]{7,}\d|\(\d{2,4}\)[\s.-]?\d{3,4}[\s.-]?\d{3,4}|\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b|\b\d{10,}\b|\btel:|\b\d{3}[\s.-]\d{3}[\s.-]\d{2}[\s.-]\d{2}\b/i;

for (const lang of ['en', 'es'] as const) {
  test.describe(`built ${lang} page`, () => {
    test('shows no phone number in visible text or contact hrefs', async ({ page }) => {
      await page.goto(`/${lang}/`);
      const visible = await page.evaluate(() => document.body.innerText);
      const hrefs = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"], a[href^="tel:"]'),
        ].map((a) => a.getAttribute('href') ?? ''),
      );
      expect(phonePattern.test(visible)).toBe(false);
      expect(hrefs.filter((h) => h.startsWith('tel:') || phonePattern.test(h))).toEqual([]);
    });

    test('never says "Alex" and carries the email only through a mailto link', async ({ page }) => {
      await page.goto(`/${lang}/`);
      const html = await page.content();
      expect(html).not.toMatch(/\bAlex\b/i);
      // Once every mailto anchor is removed, the address must be nowhere in the markup. Scripts
      // are excluded (CV-11): the RSC payload inside them repeats the props of every client
      // component, including the mailto anchor already checked, and is not rendered content.
      const markup = html.replace(/<script\b[^>]*>.*?<\/script>/gs, '');
      const withoutMailto = markup.replace(/<a\b[^>]*href="mailto:[^"]*"[^>]*>.*?<\/a>/gs, '');
      expect(withoutMailto).not.toContain(content.contact.email);
    });

    test('shows the build year in the footer and no placeholder', async ({ page }) => {
      await page.goto(`/${lang}/`);
      const footer = await page.locator('footer').innerText();
      expect(footer).toContain(`© ${new Date().getFullYear()} Janier Alejandro Banguera Correa`);
      expect(footer).not.toContain('{year}');
    });

    test('exports no CV anchor while cv is null', async ({ page }) => {
      expect(content.cv).toBeNull();
      await page.goto(`/${lang}/`);
      await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
    });
  });
}
