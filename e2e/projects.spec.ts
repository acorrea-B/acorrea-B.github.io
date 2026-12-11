import { expect, test } from '@playwright/test';

import { content } from '../lib/content';
import { getDictionary } from '../lib/i18n';
import { contrastOf, langs, overflowX, revealAll, settle, widths } from './helpers';

test.describe('projects section', () => {
  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: two project cards plus More soon, 44px link, screenshot`, async ({
        page,
      }) => {
        const t = getDictionary(lang);
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        const section = page.locator('#projects');
        await expect(section.getByRole('heading', { level: 2 })).toHaveText(
          t.projects.selected.title,
        );
        // Contract test 11: two project cards plus the "More soon" card.
        await expect(section.locator('[data-project]')).toHaveCount(2);
        await expect(section.locator('[data-project-soon]')).toHaveCount(1);
        await expect(section.getByRole('list', { name: t.nav.projects })).toBeVisible();
        await expect(section.getByRole('heading', { level: 3 })).toHaveText([
          t.projects[1].t,
          t.projects[2].t,
        ]);

        // The linked card is one link, named "title, domain, opens in a new tab".
        const link = section.getByRole('link');
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('href', content.projects[0].url!);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        await expect(link).toHaveAccessibleName(
          `${t.projects[1].t} profile.acorrea-b.com ${t.projects.newtab}`,
        );
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(section.getByText(t.projects.nolink)).toBeVisible();
        expect(await overflowX(page)).toBeLessThanOrEqual(0);

        await revealAll(page);
        await section.scrollIntoViewIfNeeded();
        await settle(page);
        await section.screenshot({
          path: `test-results/screenshots/projects-${width}-${lang}.png`,
          animations: 'disabled',
        });
      });
    }
  }

  test('the nav anchor lands on the section', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Projects' })
      .click();
    await expect(page).toHaveURL(/#projects$/);
    await expect
      .poll(() => page.locator('#projects').evaluate((el) => el.getBoundingClientRect().top))
      .toBeLessThan(400);
  });

  test('the section follows the experience section in the page', async ({ page }) => {
    await page.goto('/en/');
    const order = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
    expect(order.indexOf('projects')).toBe(order.indexOf('experience') + 1);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: card text, status, chips and the domain meet 4.5:1`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto('/en/');
      await revealAll(page);
      const section = page.locator('#projects');
      await section.scrollIntoViewIfNeeded();
      const first = section.locator('[data-project]').first();
      const second = section.locator('[data-project]').nth(1);
      for (const target of [
        first.locator('h3'),
        first.locator('p').first(),
        first.locator('ul li').first(),
        first.locator('.font-mono span').first(),
        first.locator('span.text-success-text'),
        second.locator('p').last(),
        section.locator('[data-project-soon] p').last(),
      ]) {
        expect(await contrastOf(target), scheme).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test('keyboard: the linked card is one tab stop with a visible focus ring', async ({ page }) => {
    await page.goto('/en/');
    const link = page.locator('#projects a');
    await link.focus();
    const ring = await link.evaluate((el) => {
      const style = getComputedStyle(el);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(ring).toEqual({ style: 'solid', width: '2px' });
    expect(await page.locator('#projects a, #projects button').count()).toBe(1);
  });

  test('reduced motion: cards fade in without a transform', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await page.locator('#projects').scrollIntoViewIfNeeded();
    const item = page.locator('#projects [data-reveal]').first();
    await expect(item).toHaveAttribute('data-reveal', 'in');
    await expect(item).toHaveCSS('animation-name', /fade-in/);
    await expect(item).toHaveCSS('transform', 'none');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every card is visible', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('#projects [data-project]').first()).toBeVisible();
      await expect(page.locator('#projects [data-project-soon]')).toBeVisible();
      await expect(page.locator('#projects [data-reveal]').first()).toHaveCSS('opacity', '1');
    });
  });
});
