import { expect, test } from '@playwright/test';

test.describe('root language switch (/)', () => {
  test.describe('with JavaScript', () => {
    test.use({ locale: 'es-CO' });
    test('a Spanish browser lands on /es/', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/es\/$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    });
  });

  test.describe('English and other browsers', () => {
    test.use({ locale: 'fr-FR' });
    test('anything else lands on /en/', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/en\/$/);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('serves links to both languages and a refresh to /en/', async ({ page, request }) => {
      const html = await (await request.get('/')).text();
      expect(html).toMatch(/<noscript>\s*<meta http-equiv="refresh" content="0;\s*url=\/en\/"/);
      expect(html).toContain('<link rel="canonical" href="https://acorrea-b.com/en/"');
      expect(html).not.toMatch(/noindex/i);
      expect(html).not.toMatch(/@gmail|aljyque95|mailto:|tel:/i);

      await page.goto('/');
      await expect(page).toHaveURL(/\/en\/$/);
    });
  });

  test('the page offers a link per language and names no personal data', async ({ page }) => {
    // The redirect script would leave the page: render the served document without scripts.
    const response = await page.request.get('/');
    const html = await response.text();
    await page.setContent(html.replace(/<script[\s\S]*?<\/script>/g, ''));
    await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/');
    await expect(page.getByRole('link', { name: 'Español' })).toHaveAttribute('href', '/es/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Janier Alejandro Banguera Correa',
    );
  });

  test('carries share tags and hreflang for the default locale, with no contact data', async ({
    request,
  }) => {
    // Prettier may wrap long tags over several lines: compare on collapsed whitespace.
    const html = (await (await request.get('/')).text()).replace(/\s+/g, ' ');
    const tag = (attr: string, key: string) =>
      new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`).exec(html)?.[1];

    expect(tag('property', 'og:title')).toBe(
      'Janier Alejandro Banguera Correa | Senior Backend Engineer',
    );
    expect(tag('property', 'og:description')).toMatch(/^Senior backend engineer/);
    expect(tag('property', 'og:type')).toBe('website');
    expect(tag('property', 'og:url')).toBe('https://acorrea-b.com/en/');
    expect(tag('property', 'og:image')).toBe('https://acorrea-b.com/en/og.png');
    expect(tag('name', 'twitter:card')).toBe('summary_large_image');
    expect(tag('name', 'twitter:image')).toBe('https://acorrea-b.com/en/og.png');
    for (const [lang, url] of [
      ['en', 'https://acorrea-b.com/en/'],
      ['es', 'https://acorrea-b.com/es/'],
      ['x-default', 'https://acorrea-b.com/en/'],
    ]) {
      expect(html).toContain(`<link rel="alternate" hreflang="${lang}" href="${url}"`);
    }
    expect(html).not.toMatch(/@gmail|aljyque95|mailto:|tel:/i);
  });

  test('redirects with no console error and no request to github.io', async ({ page }) => {
    const errors: string[] = [];
    const hosts: string[] = [];
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => hosts.push(new URL(request.url()).hostname));
    await page.goto('/');
    await page.waitForURL(/\/en\/$/);
    expect(errors).toEqual([]);
    expect(hosts.filter((host) => host.endsWith('github.io'))).toEqual([]);
  });
});
