import { expect, test, type Page } from '@playwright/test';

/** Resolves a CSS colour to the browser's computed rgb() string. */
async function resolve(page: Page, color: string) {
  return page.evaluate((value) => {
    const probe = document.createElement('div');
    probe.style.color = value;
    document.body.append(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  }, color);
}

const body = (page: Page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return { background: style.backgroundColor, color: style.color };
  });

const schemes = {
  light: { canvas: 'hsl(215 10% 96%)', ink: 'hsl(215 10% 8%)' },
  dark: { canvas: 'hsl(215 10% 8%)', ink: 'hsl(215 10% 94%)' },
} as const;

for (const scheme of ['light', 'dark'] as const) {
  test(`the body paints the ${scheme} canvas and ink when the OS asks for ${scheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/en/');
    const painted = await body(page);
    expect(painted.background).toBe(await resolve(page, schemes[scheme].canvas));
    expect(painted.color).toBe(await resolve(page, schemes[scheme].ink));
  });

  test(`data-scheme="${scheme}" overrides the OS preference`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme === 'light' ? 'dark' : 'light' });
    await page.goto('/en/');
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-scheme', value),
      scheme,
    );
    const painted = await body(page);
    expect(painted.background).toBe(await resolve(page, schemes[scheme].canvas));
    expect(painted.color).toBe(await resolve(page, schemes[scheme].ink));
  });
}

test('prefers-reduced-motion removes the entrance offset and collapses durations', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  // The CSS minifier may print 160ms as .16s, so durations are compared in milliseconds.
  const tokens = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    const ms = (name: string) => {
      const value = style.getPropertyValue(name).trim();
      return value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000;
    };
    return {
      enterY: style.getPropertyValue('--enter-y').trim(),
      stagger: ms('--stagger-step'),
      base: ms('--duration-base'),
      short: ms('--duration-short'),
    };
  });
  expect(tokens).toEqual({ enterY: '0px', stagger: 0, base: 160, short: 160 });
});
