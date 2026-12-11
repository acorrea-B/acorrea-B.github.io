import { expect, test } from '@playwright/test';

import { contrastOf, langs, overflowX, settle, widths } from './helpers';

const available = { en: 'Open to remote roles', es: 'Disponible para roles remotos' } as const;
const ctas = {
  en: { contact: 'Contact me', projects: 'See projects' },
  es: { contact: 'Escríbeme', projects: 'Ver proyectos' },
} as const;

test.describe('hero', () => {
  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: content, 44px targets, no overflow, screenshot`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(
          'Janier Alejandro Banguera Correa',
        );
        await expect(page.getByText(available[lang])).toBeVisible();
        const stats = page.locator('[data-hero] li');
        await expect(stats).toHaveCount(3);
        await expect(stats.nth(2)).toContainText('−99%');

        for (const name of [ctas[lang].contact, ctas[lang].projects]) {
          const box = await page.getByRole('link', { name, exact: true }).boundingBox();
          // 43.99 absorbs sub-pixel layout (a 44px target measured as 43.99997).
          expect(box?.height, name).toBeGreaterThanOrEqual(43.99);
          expect(box?.width, name).toBeGreaterThanOrEqual(43.99);
        }
        expect(await overflowX(page)).toBeLessThanOrEqual(0);

        await settle(page);
        await page.screenshot({
          path: `test-results/screenshots/hero-${width}-${lang}.png`,
          animations: 'disabled',
        });
      });
    }
  }

  test('text meets 4.5:1 and the focus ring is visible, in both schemes', async ({ page }) => {
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/en/');
      await settle(page);
      const targets = [
        page.getByRole('heading', { level: 1 }),
        page.locator('[data-hero] [data-hero-role]'),
        page.locator('[data-hero] [data-hero-lead]'),
        page.locator('[data-hero] [data-hero-location]'),
        page.locator('[data-hero] li').first().locator('p').first(),
        page.locator('[data-hero] li').first().locator('p').nth(1),
        page.getByRole('link', { name: ctas.en.contact, exact: true }),
        page.getByRole('link', { name: ctas.en.projects, exact: true }),
      ];
      for (const target of targets) {
        expect(await contrastOf(target), `${scheme} contrast`).toBeGreaterThanOrEqual(4.5);
      }
    }

    await page.goto('/en/');
    await page.getByRole('link', { name: ctas.en.contact, exact: true }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement as Element);
      return { style: style.outlineStyle, width: style.outlineWidth, offset: style.outlineOffset };
    });
    expect(ring).toEqual({ style: 'solid', width: '2px', offset: '2px' });
  });

  test('keyboard order after the header is contact, then projects', async ({ page }) => {
    await page.goto('/en/');
    await page.getByRole('radio', { name: 'Dark' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: ctas.en.contact, exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: ctas.en.projects, exact: true })).toBeFocused();
  });

  test('reduced motion: the entrance is a 160ms opacity fade with no transform', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    const items = await page.locator('[data-hero-rise]').evaluateAll((els) =>
      els.map((el) => {
        const style = getComputedStyle(el);
        return { name: style.animationName, duration: style.animationDuration };
      }),
    );
    expect(items.length).toBeGreaterThanOrEqual(5);
    for (const item of items) expect(item).toEqual({ name: 'fade-in', duration: '0.16s' });
    await settle(page);
    const transforms = await page
      .locator('[data-hero-rise]')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
    expect(new Set(transforms)).toEqual(new Set(['none']));
  });

  test('full motion: the entrance rises with the hero keyframes and a capped stagger', async ({
    page,
  }) => {
    await page.goto('/en/');
    const items = await page.locator('[data-hero-rise]').evaluateAll((els) =>
      els.map((el) => {
        const style = getComputedStyle(el);
        return { name: style.animationName, delay: style.animationDelay };
      }),
    );
    expect(new Set(items.map((i) => i.name))).toEqual(new Set(['hero-rise']));
    const delays = items.map((i) => Math.round(parseFloat(i.delay) * 1000));
    expect(Math.max(...delays)).toBeLessThanOrEqual(250);
    expect(delays).toEqual([...delays].sort((a, b) => a - b));
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the hero content is rendered and visible', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByText(available.en)).toBeVisible();
      await expect(page.locator('[data-hero] li').first()).toBeVisible();
      await expect(page.getByRole('link', { name: ctas.en.contact, exact: true })).toBeVisible();
    });
  });
});
