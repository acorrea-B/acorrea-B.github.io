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

/** The hero's last stat card, which sits below the fold in a 300px viewport. */
function lastItem(page: Page, statValue: string) {
  const link = page.getByText(statValue, { exact: true });
  return { link, wrapper: page.locator('[data-hero] [data-reveal]').filter({ has: link }) };
}

const opacityOf = (wrapper: ReturnType<typeof lastItem>['wrapper']) =>
  wrapper.evaluate((el) => getComputedStyle(el).opacity);

const pages = [
  ['en', '−99%'],
  ['es', '−99%'],
] as const;

/** Computed animation-delay of every hero stat reveal, in milliseconds, in document order. */
const delaysMs = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-hero] [data-reveal]')].map((el) => {
      const value = getComputedStyle(el).animationDelay;
      return Math.round(value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000);
    }),
  );

test.describe('reveal motion', () => {
  test('the stagger applies per index: 0, 50 and 100ms', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    await expect(page.locator('[data-hero] [data-reveal="in"]')).toHaveCount(3);
    expect(await delaysMs(page)).toEqual([0, 50, 100]);
  });

  test('reduced motion: every delay is 0', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/en/');
    await expect(page.locator('[data-hero] [data-reveal="in"]')).toHaveCount(3);
    expect(await delaysMs(page)).toEqual([0, 0, 0]);
  });

  for (const [lang, linkName] of pages) {
    test(`${lang}: content below the fold stays hidden until scrolled into view, then enters once`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 300 });
      await page.goto(`/${lang}/`);
      const { link, wrapper } = lastItem(page, linkName);

      await expect(wrapper).toHaveAttribute('data-reveal', 'out');
      expect(await opacityOf(wrapper)).toBe('0');

      await link.scrollIntoViewIfNeeded();
      await expect(wrapper).toHaveAttribute('data-reveal', 'in');
      await expect.poll(() => opacityOf(wrapper)).toBe('1');
      expect(await wrapper.evaluate((el) => getComputedStyle(el).animationName)).toBe('card-in');

      // Once: scrolling away does not hide it again.
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(wrapper).toHaveAttribute('data-reveal', 'in');
      expect(await opacityOf(wrapper)).toBe('1');
    });
  }

  test('reduced motion: a 160ms opacity-only fade on scroll, never a transform', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 375, height: 300 });
    await page.goto('/en/');
    const { link, wrapper } = lastItem(page, pages[0][1]);

    await expect(wrapper).toHaveAttribute('data-reveal', 'out');
    await link.scrollIntoViewIfNeeded();
    await expect(wrapper).toHaveAttribute('data-reveal', 'in');
    await expect
      .poll(() =>
        wrapper.evaluate((el) => {
          const style = getComputedStyle(el);
          return {
            opacity: style.opacity,
            transform: style.transform,
            animationName: style.animationName,
            duration: style.animationDuration,
          };
        }),
      )
      .toEqual({ opacity: '1', transform: 'none', animationName: 'fade-in', duration: '0.16s' });

    // Every revealed element ends visible with no transform once the page has been read through
    // (an item jumped over is revealed when it is scrolled back into view, not before).
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 100) {
        window.scrollTo(0, y);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    });
    await expect
      .poll(async () =>
        (await revealed(page)).every((i) => i.opacity === '1' && i.transform === 'none'),
      )
      .toBe(true);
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
      // Wait for the state, not for time: every item has entered and finished fading in.
      await expect
        .poll(async () =>
          (await revealed(page)).every((i) => i.state === 'in' && i.opacity === '1'),
        )
        .toBe(true);
      await page.evaluate(() => window.scrollTo(0, 0));
      expect(await layoutShift(page)).toBe(0);
    });
  }
});
