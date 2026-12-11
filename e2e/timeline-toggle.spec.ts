import { expect, test, type Page } from '@playwright/test';

import { getDictionary } from '../lib/i18n';
import { contrastOf, langs, overflowX, revealAll, settle, widths } from './helpers';

const toggle = (page: Page) => page.locator('#experience button[data-tl-toggle]');
const roleButtons = (page: Page) => page.locator('#experience button[aria-expanded]');
const states = (page: Page) =>
  roleButtons(page).evaluateAll((els) => els.map((el) => el.getAttribute('aria-expanded')));
const panelHeights = (page: Page) =>
  page
    .locator('#experience [data-tl-panel]')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));

test.describe('timeline expand all', () => {
  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: toggle is a 44px target, opens and closes every role`, async ({
        page,
      }) => {
        const t = getDictionary(lang);
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        await expect(toggle(page)).toHaveText(t.timeline.expand);
        await expect(toggle(page)).not.toHaveAttribute('aria-pressed');
        const box = await toggle(page).boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(44);
        expect(box!.width).toBeGreaterThanOrEqual(44);

        await toggle(page).click();
        await expect(toggle(page)).toHaveText(t.timeline.collapse);
        await expect(toggle(page)).not.toHaveAttribute('aria-pressed');
        expect(await states(page)).toEqual(['true', 'true', 'true', 'true']);
        await expect.poll(async () => (await panelHeights(page)).every((h) => h > 40)).toBe(true);
        expect(await overflowX(page)).toBeLessThanOrEqual(0);

        await revealAll(page);
        await page.locator('#experience').scrollIntoViewIfNeeded();
        await settle(page);
        await page.locator('#experience').screenshot({
          path: `test-results/screenshots/experience-expanded-${width}-${lang}.png`,
          animations: 'disabled',
        });

        await toggle(page).click();
        await expect(toggle(page)).toHaveText(t.timeline.expand);
        expect(await states(page)).toEqual(['false', 'false', 'false', 'false']);
        await expect.poll(async () => (await panelHeights(page)).every((h) => h === 0)).toBe(true);
      });
    }
  }

  test('keyboard: Enter and Space operate the toggle, then a single role closes alone', async ({
    page,
  }) => {
    await page.goto('/en/');
    await toggle(page).focus();
    await page.keyboard.press('Enter');
    expect(await states(page)).toEqual(['true', 'true', 'true', 'true']);
    await page.keyboard.press('Space');
    expect(await states(page)).toEqual(['false', 'false', 'false', 'false']);
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await expect(roleButtons(page).first()).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    expect(await states(page)).toEqual(['true', 'false', 'true', 'true']);
    const ring = await toggle(page).evaluate((el) => {
      (el as HTMLElement).focus();
      return getComputedStyle(el).outlineStyle;
    });
    expect(ring).not.toBe('none');
  });

  for (const width of widths) {
    test(`at ${width}px the spine fill sits on the grey track (same x)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/en/');
      const fill = page.locator('#experience [data-spine]');
      const track = fill.locator('xpath=..');
      const [f, t] = [await fill.boundingBox(), await track.boundingBox()];
      expect(Math.abs(f!.x - t!.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(f!.width - t!.width)).toBeLessThanOrEqual(1);
    });
  }

  test('keyboard: the toggle comes before the first role in the tab order', async ({ page }) => {
    await page.goto('/en/');
    await toggle(page).focus();
    await page.keyboard.press('Tab');
    await expect(roleButtons(page).first()).toBeFocused();
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: toggle text meets 4.5:1 in both states`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/en/');
      expect(await contrastOf(toggle(page).locator('span'))).toBeGreaterThanOrEqual(4.5);
      await toggle(page).click();
      expect(await contrastOf(toggle(page).locator('span'))).toBeGreaterThanOrEqual(4.5);
    });
  }

  test('reduced motion: expand all snaps the height and only fades', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await toggle(page).click();
    const property = await page
      .locator('#experience [data-tl-panel]')
      .nth(1)
      .evaluate((el) => getComputedStyle(el).transitionProperty);
    expect(property).not.toContain('grid-template-rows');
    await expect.poll(async () => (await panelHeights(page)).every((h) => h > 40)).toBe(true);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the inert toggle is not shown and every role is readable', async ({ page }) => {
      await page.goto('/en/');
      await expect(toggle(page)).toBeHidden();
      await expect(page.locator('#experience [data-tl-panel]').nth(3)).toBeVisible();
    });
  });
});
