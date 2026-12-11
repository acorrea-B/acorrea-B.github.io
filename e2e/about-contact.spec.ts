import { expect, test } from '@playwright/test';

import { content } from '../lib/content';
import { getDictionary } from '../lib/i18n';
import { contrastOf, langs, overflowX, revealAll, settle, widths } from './helpers';

const order = ['experience', 'projects', 'stack', 'education', 'about', 'contact'];

test.describe('about and contact sections', () => {
  for (const width of widths) {
    for (const lang of langs) {
      test(`${lang} at ${width}px: about text, contact links as 44px targets, screenshots`, async ({
        page,
      }) => {
        const t = getDictionary(lang);
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);

        const about = page.locator('#about');
        await expect(about.getByRole('heading', { level: 2 })).toHaveText(t.about.title);
        await expect(about.locator('[data-about-body]')).toHaveText(t.about.body);

        const contact = page.locator('#contact');
        await expect(contact.getByRole('heading', { level: 2 })).toHaveText(t.contact.title);
        await expect(contact.getByText(t.contact.lead)).toBeVisible();
        const links = contact.getByRole('link');
        await expect(links).toHaveCount(4);
        await expect(links.nth(0)).toHaveAttribute('href', `mailto:${content.contact.email}`);
        for (const [index, link] of content.contact.links.entries()) {
          await expect(links.nth(index + 1)).toHaveAttribute('href', link.url);
          await expect(links.nth(index + 1)).toHaveAttribute('rel', 'noopener noreferrer');
        }
        for (const box of await links.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().height),
        )) {
          expect(box).toBeGreaterThanOrEqual(43.99);
        }
        // No phone and no CV control while cv is null.
        await expect(contact.locator('a[href^="tel:"], a[href$=".pdf"], button')).toHaveCount(0);
        expect(await overflowX(page)).toBeLessThanOrEqual(0);

        await revealAll(page);
        for (const [name, section] of [
          ['about', about],
          ['contact', contact],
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

  for (const lang of langs) {
    test(`${lang}: every header nav anchor resolves to a section, in page order`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/${lang}/`);
      const hrefs = await page
        .getByRole('navigation', { name: getDictionary(lang).nav.label })
        .getByRole('link')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href')!));
      const ids = hrefs.map((href) => href.split('#')[1]!);
      expect(ids).toEqual(order);
      const sections = await page
        .locator('main > section[id]')
        .evaluateAll((els) => els.map((el) => el.id));
      expect(sections.filter((id) => order.includes(id))).toEqual(order);
      for (const id of ids) await expect(page.locator(`#${id}`)).toHaveCount(1);
    });
  }

  test('the About and Contact nav links land on their sections', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/');
    for (const name of ['About', 'Contact']) {
      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name, exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(`#${name.toLowerCase()}$`));
      await expect
        .poll(() =>
          page.locator(`#${name.toLowerCase()}`).evaluate((el) => el.getBoundingClientRect().top),
        )
        .toBeLessThan(400);
    }
    // The hero calls to action reach the contact and projects anchors too.
    await page.goto('/en/');
    await page
      .getByRole('link', { name: getDictionary('en').cta.contact })
      .first()
      .click();
    await expect(page).toHaveURL(/#contact$/);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${scheme}: about text, lead, buttons and profile links meet 4.5:1`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto('/en/');
      await revealAll(page);
      await page.locator('#about').scrollIntoViewIfNeeded();
      const contact = page.locator('#contact');
      for (const target of [
        page.locator('#about [data-about-body]'),
        contact.locator('p').nth(1),
        contact.getByRole('link').first().locator('span').last(),
        contact.getByRole('link').nth(1).locator('span').nth(0),
        contact.getByRole('link').nth(2).locator('span').nth(0),
      ]) {
        expect(await contrastOf(target), scheme).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test('keyboard: the four contact links are tab stops in reading order with a focus ring', async ({
    page,
  }) => {
    await page.goto('/en/');
    const links = page.locator('#contact a');
    await links.first().focus();
    for (let index = 1; index < 4; index++) {
      await page.keyboard.press('Tab');
      await expect(links.nth(index)).toBeFocused();
    }
    const ring = await links.nth(3).evaluate((el) => {
      const style = getComputedStyle(el);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(ring).toEqual({ style: 'solid', width: '2px' });
  });

  test('reduced motion: the contact card fades in without a transform', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    const card = page.locator('#contact [data-reveal]').first();
    await expect(card).toHaveAttribute('data-reveal', 'in');
    await expect(card).toHaveCSS('animation-name', /fade-in/);
    await expect(card).toHaveCSS('transform', 'none');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('about and contact are visible', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('#about [data-about-body]')).toBeVisible();
      await expect(page.locator('#contact a').first()).toBeVisible();
      await expect(page.locator('#contact [data-reveal]').first()).toHaveCSS('opacity', '1');
    });
  });
});
