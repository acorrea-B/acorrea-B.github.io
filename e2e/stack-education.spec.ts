import { expect, test } from '@playwright/test';

import { content } from '../lib/content';
import { chipLabels } from '../lib/content/chips';
import { getDictionary } from '../lib/i18n';
import { contrastOf, langs, overflowX, revealAll, settle, widths } from './helpers';

test.describe('stack and education sections', () => {
  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: five stack groups, two studies, no overflow, screenshots`, async ({
        page,
      }) => {
        const t = getDictionary(lang);
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        const stack = page.locator('#stack');
        await expect(stack.getByRole('heading', { level: 2 })).toHaveText(t.stack.title);
        // Bento placement order: Cloud (the tall card), Backend, Quality, AI, Personal.
        const placed = (['g2', 'g1', 'g3', 'g4', 'g5'] as const).map((id) =>
          content.stack.find((g) => g.id === id)!,
        );
        await expect(stack.getByRole('heading', { level: 3 })).toHaveText(
          placed.map((g) => t.stack[g.id]),
        );
        await expect(stack.locator('[data-stack-group]')).toHaveCount(5);
        for (const [index, group] of placed.entries()) {
          await expect(stack.locator('[data-stack-group]').nth(index).locator('li')).toHaveText(
            chipLabels(group.items, t),
          );
        }

        const education = page.locator('#education');
        await expect(education.getByRole('heading', { level: 2 })).toHaveText(t.education.title);
        await expect(education.locator('[data-education]')).toHaveCount(2);
        await expect(education.locator('[data-languages]')).toContainText(t.stack.languages.b);
        expect(await overflowX(page)).toBeLessThanOrEqual(0);

        await revealAll(page);
        for (const [name, section] of [
          ['stack', stack],
          ['education', education],
        ] as const) {
          await section.scrollIntoViewIfNeeded();
          await settle(page);
          await section.screenshot({
            path: `test-results/screenshots/${name}-${width}-${lang}.png`,
            animations: 'disabled',
          });
        }
      });
    }
  }

  test('the nav anchors land on both sections', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/');
    for (const [name, id] of [
      ['Stack', 'stack'],
      ['Education', 'education'],
    ] as const) {
      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name, exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect
        .poll(() => page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top))
        .toBeLessThan(400);
    }
  });

  test('sections follow the page order: experience, projects, stack, education', async ({
    page,
  }) => {
    await page.goto('/en/');
    const order = await page.locator('main > section').evaluateAll((els) => els.map((e) => e.id));
    const wanted = ['experience', 'projects', 'stack', 'education'];
    expect(order.filter((id) => wanted.includes(id))).toEqual(wanted);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: chips, headings and study text meet 4.5:1`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto('/en/');
      await revealAll(page);
      await page.locator('#stack').scrollIntoViewIfNeeded();
      for (const target of [
        page.locator('#stack [data-stack-group] h3').first(),
        page.locator('#stack [data-stack-group] li').first(),
        page.locator('#education [data-education] h3').first(),
        page.locator('#education [data-education] p').first(),
        page.locator('#education [data-education] p').last(),
        page.locator('#education [data-languages] span').last(),
      ]) {
        expect(await contrastOf(target), scheme).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test('reduced motion: the groups fade in without a transform', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await page.locator('#stack').scrollIntoViewIfNeeded();
    const item = page.locator('#stack [data-reveal]').first();
    await expect(item).toHaveAttribute('data-reveal', 'in');
    await expect(item).toHaveCSS('animation-name', /fade-in/);
    await expect(item).toHaveCSS('transform', 'none');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every group and study is visible', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('#stack [data-stack-group]').last()).toBeVisible();
      await expect(page.locator('#education [data-education]').last()).toBeVisible();
      await expect(page.locator('#stack [data-reveal]').first()).toHaveCSS('opacity', '1');
    });
  });
});
