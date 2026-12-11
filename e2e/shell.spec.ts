import { expect, test, type Page } from '@playwright/test';

const widths = [375, 768, 1280] as const;
const langs = ['en', 'es'] as const;

/** Accessible name of the scheme radios per language, in system / light / dark order. */
const schemeNames = {
  en: ['System', 'Light', 'Dark'],
  es: ['Sistema', 'Claro', 'Oscuro'],
} as const;

const storedScheme = (page: Page) => page.evaluate(() => localStorage.getItem('scheme'));
const htmlScheme = (page: Page) => page.evaluate(() => document.documentElement.dataset.scheme);

test.describe('layout shell', () => {
  test('exposes one banner, one main, one contentinfo and labelled navs', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Language' })).toBeVisible();
    await expect(page.getByRole('radiogroup', { name: 'Color scheme' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('the skip link is the first tab stop, shows on focus and moves focus to main', async ({
    page,
  }) => {
    await page.goto('/en/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    const box = await skip.boundingBox();
    expect(box && box.x >= 0 && box.y >= 0 && box.width > 1 && box.height >= 44).toBe(true);
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('the Spanish shell is fully translated', async ({ page }) => {
    await page.goto('/es/');
    await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeAttached();
    await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    await expect(page.getByRole('radiogroup', { name: 'Esquema de color' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Oscuro' })).toBeAttached();
    await expect(page.getByRole('navigation', { name: 'Idioma' })).toBeVisible();
  });

  test('language links keep aria-current and switch the html lang', async ({ page }) => {
    await page.goto('/en/');
    const language = page.getByRole('navigation', { name: 'Language' });
    await expect(language.getByRole('link', { name: 'English' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(language.getByRole('link', { name: 'Español' })).not.toHaveAttribute(
      'aria-current',
      'page',
    );
    await language.getByRole('link', { name: 'Español' }).click();
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(
      page.getByRole('navigation', { name: 'Idioma' }).getByRole('link', { name: 'Español' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('the scheme toggle is one tab stop and arrow keys select, apply and store', async ({
    page,
  }) => {
    await page.goto('/en/');
    const [system, light, dark] = schemeNames.en.map((name) => page.getByRole('radio', { name }));
    await expect(system).toBeChecked();
    expect(await htmlScheme(page)).toBeUndefined();

    await system.focus();
    await page.keyboard.press('ArrowRight');
    await expect(light).toBeChecked();
    expect(await htmlScheme(page)).toBe('light');
    expect(await storedScheme(page)).toBe('light');

    await page.keyboard.press('ArrowRight');
    await expect(dark).toBeChecked();
    expect(await htmlScheme(page)).toBe('dark');

    // Tab leaves the group: the radios are a single tab stop.
    await page.keyboard.press('Tab');
    const stillInGroup = await page.evaluate(
      () => document.activeElement?.getAttribute('type') === 'radio',
    );
    expect(stillInGroup).toBe(false);

    // The choice survives a reload (head script) and a language switch.
    await page.reload();
    await expect(dark).toBeChecked();
    expect(await htmlScheme(page)).toBe('dark');
    await page.getByRole('link', { name: 'Español' }).click();
    await expect(page.getByRole('radio', { name: 'Oscuro' })).toBeChecked();
    expect(await htmlScheme(page)).toBe('dark');

    // System clears the stored choice and hands control back to the OS.
    // The radio is visually hidden: a pointer user clicks its 44px label.
    await page
      .locator('label')
      .filter({ has: page.getByRole('radio', { name: 'Sistema' }) })
      .click();
    await expect(page.getByRole('radio', { name: 'Sistema' })).toBeChecked();
    expect(await storedScheme(page)).toBeNull();
    expect(await htmlScheme(page)).toBeUndefined();
  });

  test('a stored scheme is on <html> before the document finishes parsing', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('scheme', 'dark');
      document.addEventListener('readystatechange', () => {
        if (document.readyState === 'interactive') {
          (window as unknown as { seen: string | undefined }).seen =
            document.documentElement.dataset.scheme;
        }
      });
    });
    await page.goto('/en/');
    expect(await page.evaluate(() => (window as unknown as { seen?: string }).seen)).toBe('dark');
    expect(
      await page.evaluate(() => document.head.querySelector('script:not([src])') !== null),
    ).toBe(true);
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      'content',
      'light dark',
    );
  });

  test('the html element has the js class and focus rings are visible', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('html')).toHaveClass(/\bjs\b/);
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement as Element);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline).toEqual({ style: 'solid', width: '2px' });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the whole shell is rendered and usable', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
      await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Español' })).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
    });
  });

  test('makes no request outside the origin', async ({ page }) => {
    const hosts = new Set<string>();
    page.on('request', (request) => hosts.add(new URL(request.url()).hostname));
    await page.goto('/en/');
    expect([...hosts]).toEqual(['127.0.0.1']);
  });

  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: 44px targets, no horizontal scroll, screenshot`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        const small = await page.evaluate(() =>
          [...document.querySelectorAll('header a, header label, footer a')]
            .map((el) => ({ el, box: el.getBoundingClientRect() }))
            .filter(({ box }) => box.width < 44 || box.height < 44)
            .map(({ el, box }) => `${el.textContent?.trim()} ${box.width}x${box.height}`),
        );
        expect(small).toEqual([]);

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);

        await expect(page.getByRole('radio', { name: schemeNames[lang][0] })).toBeAttached();
        // Settle first: every reveal item inside the viewport has entered and finished fading in.
        await expect
          .poll(() =>
            page.evaluate(() =>
              [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
                .filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.9)
                .every((el) => el.dataset.reveal === 'in' && getComputedStyle(el).opacity === '1'),
            ),
          )
          .toBe(true);
        await page.screenshot({
          path: `test-results/screenshots/shell-${width}-${lang}.png`,
          animations: 'disabled',
        });
      });
    }
  }
});
