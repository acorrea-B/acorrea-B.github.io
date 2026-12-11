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
});
