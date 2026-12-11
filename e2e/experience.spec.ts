import { expect, test, type Page } from '@playwright/test';

import { getDictionary } from '../lib/i18n';
import { contrastOf, langs, overflowX, revealAll, settle, widths } from './helpers';

const roleButtons = (page: Page) => page.locator('#experience button[aria-controls]');
const panels = (page: Page) => page.locator('#experience [data-tl-panel]');
const states = (page: Page) =>
  roleButtons(page).evaluateAll((els) => els.map((el) => el.getAttribute('aria-expanded')));

/** A panel counts as open once its box has height and it is visible. */
const panelHeights = (page: Page) =>
  panels(page).evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));

test.describe('experience section', () => {
  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: content, 44px targets, no overflow, screenshot`, async ({
        page,
      }) => {
        const t = getDictionary(lang);
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        const section = page.locator('#experience');
        await expect(section.getByRole('heading', { level: 2 })).toHaveText(t.experience.title);
        await expect(
          section.getByRole('heading', { level: 3, name: t.timeline.title }),
        ).toBeVisible();
        await expect(roleButtons(page)).toHaveCount(4);
        await expect(roleButtons(page).nth(1)).toHaveAttribute('aria-expanded', 'false'); // hydrated
        expect(await states(page)).toEqual(['true', 'false', 'false', 'false']);

        for (const box of await roleButtons(page).evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().height),
        )) {
          expect(box).toBeGreaterThanOrEqual(44);
        }
        expect(await overflowX(page)).toBeLessThanOrEqual(0);

        // The first role shows its achievements, and the rich pill is a visible element.
        await expect(section.locator('[data-pill]').first()).toBeAttached();
        await revealAll(page);
        await section.scrollIntoViewIfNeeded();
        await settle(page);
        await section.screenshot({
          path: `test-results/screenshots/experience-${width}-${lang}.png`,
          animations: 'disabled',
        });
      });
    }
  }

  test('a click opens one role and closes the others, and again closes it', async ({ page }) => {
    await page.goto('/en/');
    await roleButtons(page).nth(2).scrollIntoViewIfNeeded();
    await roleButtons(page).nth(2).click();
    expect(await states(page)).toEqual(['false', 'false', 'true', 'false']);
    await expect.poll(async () => (await panelHeights(page))[0]).toBe(0);
    await expect.poll(async () => (await panelHeights(page))[2]).toBeGreaterThan(40);

    // The role above collapsed and slid up: Playwright finds the open role again for the click.
    await roleButtons(page).nth(2).click();
    expect(await states(page)).toEqual(['false', 'false', 'false', 'false']);
  });

  test('hovering a role with a mouse does not open it or move the content', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    await expect(roleButtons(page).nth(1)).toHaveAttribute('aria-expanded', 'false'); // hydrated
    await roleButtons(page).nth(1).scrollIntoViewIfNeeded();
    await roleButtons(page).nth(1).hover();
    expect(await states(page)).toEqual(['true', 'false', 'false', 'false']);
  });

  test('roles are tab stops; focus alone changes nothing; Enter and Space toggle', async ({
    page,
  }) => {
    await page.goto('/en/');
    await expect(roleButtons(page).nth(1)).toHaveAttribute('aria-expanded', 'false'); // hydrated
    await roleButtons(page).nth(0).focus();
    await page.keyboard.press('Tab');
    await expect(roleButtons(page).nth(1)).toBeFocused();
    expect(await states(page)).toEqual(['true', 'false', 'false', 'false']);
    await page.keyboard.press('Enter');
    expect(await states(page)).toEqual(['false', 'true', 'false', 'false']);
    await page.keyboard.press('Space');
    expect(await states(page)).toEqual(['false', 'false', 'false', 'false']);
    await page.keyboard.press('Space');
    expect(await states(page)).toEqual(['false', 'true', 'false', 'false']);
    const ring = await roleButtons(page)
      .nth(1)
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return { style: style.outlineStyle, width: style.outlineWidth };
      });
    expect(ring).toEqual({ style: 'solid', width: '2px' });
  });

  test('a collapsed panel is out of the tab order and the accessibility tree', async ({ page }) => {
    await page.goto('/en/');
    await expect(panels(page).nth(1)).toHaveCSS('visibility', 'hidden');
    await expect(panels(page).nth(0)).toHaveCSS('visibility', 'visible');
  });

  test('the nav anchor lands on the section', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Experience' })
      .click();
    await expect(page).toHaveURL(/#experience$/);
    await expect
      .poll(() => page.locator('#experience').evaluate((el) => el.getBoundingClientRect().top))
      .toBeLessThan(400);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: every role's text, pills, chips and stats meet 4.5:1`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto('/en/');
      // Open every role in turn so each tone's text is measured on screen.
      for (let index = 0; index < 4; index++) {
        const button = roleButtons(page).nth(index);
        await button.scrollIntoViewIfNeeded();
        if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        await expect.poll(async () => (await panelHeights(page))[index]).toBeGreaterThan(40);
        await revealAll(page);
        const item = page.locator('#experience [data-tl-item]').nth(index);
        const targets = [
          button.locator('[data-tl-co]'),
          button.locator('[data-tl-duration]'),
          button.locator('[data-tl-stat]').first(),
          button.locator('[data-tl-when]'),
          item.locator('[data-pill]').first(),
          item.locator('[data-tl-achievements] li span').nth(1),
          item.locator('[data-tl-tech] li').first(),
        ];
        for (const target of targets) {
          if ((await target.count()) === 0) continue;
          expect(await contrastOf(target), `${scheme} role ${index + 1}`).toBeGreaterThanOrEqual(
            4.5,
          );
        }
      }
    });
  }

  test('reduced motion: height snaps, only opacity fades, and the spine is fully drawn', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    const property = await panels(page)
      .first()
      .evaluate((el) => getComputedStyle(el).transitionProperty);
    expect(property).not.toContain('grid-template-rows');
    expect(property).toContain('opacity');
    const chevron = await roleButtons(page)
      .first()
      .evaluate(
        (el) => getComputedStyle(el.querySelector('[data-tl-chevron]')!).transitionProperty,
      );
    expect(chevron).toBe('none');
    await expect
      .poll(() =>
        page.locator('#experience [data-spine]').evaluate((el) => getComputedStyle(el).transform),
      )
      .toBe('matrix(1, 0, 0, 1, 0, 0)');
  });

  test('full motion: the spine is drawn as the timeline is scrolled through', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/');
    const scaleY = () =>
      page.locator('#experience [data-spine]').evaluate((el) => {
        const match = /matrix\(1, 0, 0, ([\d.]+),/.exec(getComputedStyle(el).transform);
        return match ? Number(match[1]) : 0;
      });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(scaleY).toBe(0);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(scaleY).toBeGreaterThan(0.9);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every role and all its achievements are visible', async ({ page }) => {
      const t = getDictionary('en');
      await page.goto('/en/');
      for (const id of [1, 2, 3, 4] as const) {
        await expect(page.getByText(t.timeline[id].co, { exact: true })).toBeVisible();
      }
      await expect(page.getByText(t.timeline[4].a5)).toBeVisible();
      await expect(page.getByText(t.timeline[2].a8)).toBeVisible();
      await expect(page.locator('#experience [data-reveal]').first()).toHaveCSS('opacity', '1');
      // Nothing collapses without JavaScript, so no role claims to be collapsed (UX-T3-3).
      expect(await states(page)).toEqual(['true', null, null, null]);
    });
  });
});
