import { expect, test, type Page } from '@playwright/test';

/** Starts recording layout shifts before any content loads; read them with `layoutShift`. */
async function recordLayoutShift(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { cls: number };
    w.cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as {
        value: number;
        hadRecentInput: boolean;
      }[]) {
        if (!entry.hadRecentInput) w.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

const layoutShift = (page: Page) => page.evaluate(() => (window as unknown as { cls: number }).cls);

/** Every revealed element on the page with its opacity and transform. */
const revealed = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-reveal]')].map((el) => {
      const style = getComputedStyle(el);
      return {
        state: (el as HTMLElement).dataset.reveal,
        opacity: style.opacity,
        transform: style.transform,
        animationName: style.animationName,
      };
    }),
  );

test.describe('reveal motion', () => {
  test('content below the fold stays hidden until scrolled into view, then enters once', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 300 });
    await page.goto('/en/');
    const link = page.getByRole('link', { name: 'View the current portfolio' });
    const wrapper = page.locator('[data-reveal]').filter({ has: link });

    await expect(wrapper).toHaveAttribute('data-reveal', 'out');
    expect(await wrapper.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');

    await link.scrollIntoViewIfNeeded();
    await expect(wrapper).toHaveAttribute('data-reveal', 'in');
    await expect.poll(() => wrapper.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');

    // Once: scrolling away does not hide it again.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(wrapper).toHaveAttribute('data-reveal', 'in');
  });

  test('reduced motion: everything is visible with no transform and no animation', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 300 });
    await page.goto('/en/');
    const items = await revealed(page);
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.opacity).toBe('1');
      expect(item.transform).toBe('none');
      expect(item.animationName).toBe('none');
    }
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every revealed element is fully visible', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 300 });
      await page.goto('/en/');
      const items = await revealed(page);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) expect(item.opacity).toBe('1');
    });
  });

  for (const [width, height] of [
    [375, 667],
    [1280, 800],
  ] as const) {
    test(`CLS is 0 at ${width}px while content loads and enters`, async ({ page }) => {
      await recordLayoutShift(page);
      await page.setViewportSize({ width, height });
      await page.goto('/en/');
      await page.waitForLoadState('load');
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(800);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      expect(await layoutShift(page)).toBe(0);
    });
  }
});
