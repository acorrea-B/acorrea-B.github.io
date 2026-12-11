import { expect, test, type Page } from '@playwright/test';

/** External origins the current portfolio legitimately loads (web fonts only). */
const allowedExternal = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

/**
 * Opens a page while recording console errors and every request it makes.
 * External hosts are answered locally: the suite runs without network access
 * and must not depend on third parties being up.
 */
async function visit(page: Page, path: string) {
  const consoleErrors: string[] = [];
  const requests: URL[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    requests.push(url);
    return url.hostname === '127.0.0.1' ? route.continue() : route.fulfill({ body: '' });
  });
  await page.goto(path);
  await page.waitForLoadState('load');
  return { consoleErrors, requests };
}

for (const [path, lang] of [
  ['/en/', 'en'],
  ['/es/', 'es'],
] as const) {
  test(`the ${lang} home renders with the right html lang and heading`, async ({ page }) => {
    const { consoleErrors } = await visit(page, path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Janier Alejandro Banguera Correa',
    );
    expect(consoleErrors).toEqual([]);
  });
}

test('the Spanish home is actually translated', async ({ page }) => {
  await visit(page, '/es/');
  await expect(page.getByText('El nuevo portafolio viene en camino.')).toBeVisible();
});

for (const path of ['/', '/en/', '/es/']) {
  test(`${path} loads its stylesheet over a relative path with no mixed content`, async ({
    page,
  }) => {
    const { consoleErrors, requests } = await visit(page, path);

    const hrefs = await page
      .locator('link[rel="stylesheet"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    const own = hrefs.filter((href) => !/^https?:\/\//.test(href) || href.includes('127.0.0.1'));
    expect(own.length, 'at least one own stylesheet').toBeGreaterThan(0);
    for (const href of own) expect(href.startsWith('/'), `${href} is root-relative`).toBe(true);

    // No request leaves for the old Pages host, and none uses plain http to elsewhere.
    for (const url of requests) {
      expect(url.hostname.endsWith('github.io'), `${url} targets github.io`).toBe(false);
      if (url.hostname !== '127.0.0.1') {
        expect(url.protocol, `${url} is not https`).toBe('https:');
        expect(allowedExternal.has(url.hostname), `${url.hostname} is allowed`).toBe(true);
      }
    }

    // The CSS really applied: the body has a background color or gradient of its own.
    const painted = await page.evaluate(() => {
      const style = getComputedStyle(document.body);
      return style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backgroundImage !== 'none';
    });
    expect(painted, 'body background is painted by the stylesheet').toBe(true);
    expect(consoleErrors).toEqual([]);
  });
}
