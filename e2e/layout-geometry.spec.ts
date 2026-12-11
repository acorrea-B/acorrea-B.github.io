import { expect, test, type Locator, type Page } from '@playwright/test';

import { langs, revealAll } from './helpers';

/** Approved layout (2026-12-11): the geometry of every section at five widths, in both languages. */
const viewports = [1440, 1280, 1024, 768, 375] as const;
const tolerance = 1.5;

type Box = { left: number; right: number; top: number; bottom: number; width: number };

async function boxes(locator: Locator): Promise<Box[]> {
  return locator.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left,
        right: r.right,
        top: r.top + window.scrollY,
        bottom: r.bottom + window.scrollY,
        width: r.width,
      };
    }),
  );
}

const same = (a: number, b: number, what: string) =>
  expect(Math.abs(a - b), `${what}: ${a} vs ${b}`).toBeLessThanOrEqual(tolerance);

/** Distinct row positions of a list of boxes (their tops, merged within the tolerance). */
const rowCount = (list: Box[]) =>
  list.reduce<number[]>((rows, box) => {
    if (!rows.some((top) => Math.abs(top - box.top) <= tolerance)) rows.push(box.top);
    return rows;
  }, []).length;

/** The inner width of a section: its client width minus its horizontal padding. */
async function contentWidth(section: Locator): Promise<number> {
  return section.evaluate((el) => {
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  });
}

async function open(page: Page, lang: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`/${lang}/`);
  await revealAll(page);
}

for (const width of viewports) {
  for (const lang of langs) {
    test.describe(`${lang} at ${width}px`, () => {
      test('contact: buttons are one row from 1280, two from 768, four on mobile', async ({
        page,
      }) => {
        await open(page, lang, width);
        const links = await boxes(page.locator('#contact').getByRole('link'));
        expect(links).toHaveLength(4);
        const expected = width >= 1280 ? 1 : width >= 768 ? 2 : 4;
        expect(rowCount(links)).toBe(expected);
        // Every button stays inside the framed card.
        const [frame] = await boxes(page.locator('#contact .bg-surface-2').first());
        for (const link of links) {
          expect(link.left).toBeGreaterThanOrEqual(frame.left - tolerance);
          expect(link.right).toBeLessThanOrEqual(frame.right + tolerance);
        }
      });

      test('stack: Cloud spans two columns beside Quality, the last row closes it, no empty cards', async ({
        page,
      }) => {
        await open(page, lang, width);
        const groups = await boxes(page.locator('#stack [data-stack-group]'));
        expect(groups).toHaveLength(5);
        // DOM order: Cloud, Quality, Backend, AI, Personal.
        const [cloud, quality, backend, ai, personal] = groups;

        if (width >= 1024) {
          // Three columns, two rows: Cloud spans columns 1-2 of row 1, Quality closes it.
          same(cloud.top, quality.top, 'row 1 tops');
          same(cloud.bottom, quality.bottom, 'row 1 bottoms');
          same(backend.top, ai.top, 'row 2 tops (Backend, AI)');
          same(ai.top, personal.top, 'row 2 tops (AI, Personal)');
          same(backend.bottom, ai.bottom, 'row 2 bottoms (Backend, AI)');
          same(ai.bottom, personal.bottom, 'row 2 bottoms (AI, Personal)');
          same(cloud.left, backend.left, 'column 1 lefts');
          same(cloud.right, ai.right, 'Cloud right closes column 2');
          same(quality.left, personal.left, 'column 3 lefts');
          same(quality.right, personal.right, 'column 3 rights');
          expect(cloud.right).toBeLessThan(quality.left);
          expect(quality.bottom).toBeLessThan(personal.top);

          // No card keeps a large empty band under its last chip (padding excluded).
          const empty = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('#stack [data-stack-group]')].map((card) => {
              const chips = card.querySelectorAll('li');
              const last = chips[chips.length - 1].getBoundingClientRect().bottom;
              const pad = parseFloat(getComputedStyle(card).paddingBottom);
              return card.getBoundingClientRect().bottom - pad - last;
            }),
          );
          for (const space of empty) expect(space).toBeLessThanOrEqual(48);
        } else if (width >= 768) {
          // Cloud takes the full width, then a 2x2 grid with no hole.
          same(cloud.left, quality.left, 'Cloud left');
          same(cloud.right, backend.right, 'Cloud right');
          expect(cloud.bottom).toBeLessThanOrEqual(quality.top + tolerance);
          same(quality.top, backend.top, 'row 1 tops');
          same(quality.bottom, backend.bottom, 'row 1 bottoms');
          same(ai.top, personal.top, 'row 2 tops');
          same(ai.bottom, personal.bottom, 'row 2 bottoms');
          same(quality.left, ai.left, 'column 1 lefts');
          same(quality.right, ai.right, 'column 1 rights');
          same(backend.left, personal.left, 'column 2 lefts');
          same(backend.right, personal.right, 'column 2 rights');
        } else {
          for (const box of groups) {
            same(box.left, cloud.left, 'single column left');
            same(box.right, cloud.right, 'single column right');
          }
        }
      });

      test('projects: equal-height cards, footer right under the chips; More soon spans both', async ({
        page,
      }) => {
        await open(page, lang, width);
        const cards = await boxes(page.locator('#projects [data-project]'));
        const [soon] = await boxes(page.locator('#projects [data-project-soon]'));
        expect(cards).toHaveLength(2);

        // The footer (domain or "No public link") follows the last chip row directly.
        const gaps = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('#projects [data-project]')].map((card) => {
            const chips = card.querySelectorAll('li');
            const last = chips[chips.length - 1].getBoundingClientRect().bottom;
            const footer = card.querySelector('p:last-child')!.getBoundingClientRect().top;
            return footer - last;
          }),
        );
        for (const gap of gaps) expect(gap).toBeLessThanOrEqual(24);

        if (width >= 1024) {
          same(cards[0].top, cards[1].top, 'card tops');
          same(cards[0].bottom, cards[1].bottom, 'cards are equal height');
          expect(cards[0].right).toBeLessThan(cards[1].left);
          same(soon.left, cards[0].left, 'More soon left');
          same(soon.right, cards[1].right, 'More soon right');
          expect(soon.top).toBeGreaterThan(cards[0].bottom);
        } else {
          same(cards[0].left, cards[1].left, 'stacked lefts');
          same(cards[0].right, cards[1].right, 'stacked rights');
          expect(cards[1].top).toBeGreaterThan(cards[0].bottom - tolerance);
        }
      });

      test('hero: the name stays on one line at 1024 and the stats sit in a row below it', async ({
        page,
      }) => {
        await open(page, lang, width);
        const lines = await page.locator('#hero-title').evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
        });
        if (width >= 1024) expect(lines).toBe(1);

        const [title] = await boxes(page.locator('#hero-title'));
        const stats = await boxes(page.locator('[data-hero] > ul > li'));
        expect(stats.length).toBeGreaterThan(1);
        if (width >= 768 && width < 1280) {
          expect(rowCount(stats)).toBe(1);
          for (const stat of stats) expect(stat.top).toBeGreaterThan(title.bottom);
        }
        if (width >= 1280) {
          // Side by side: the stats column is to the right of the name block.
          for (const stat of stats) expect(stat.left).toBeGreaterThan(title.left + title.width / 2);
        }
      });

      test('wide sections use at least 95% of the container from 1024', async ({ page }) => {
        await open(page, lang, width);
        test.skip(width < 1024, 'the full-width rule applies from 1024');
        const sectionWidth = (id: string) => contentWidth(page.locator(`#${id}`));

        const checks: Array<[string, Locator, string]> = [
          [
            'experience',
            page.locator('#experience [data-tl-item]').first().locator('..'),
            'timeline',
          ],
          ['projects', page.locator('#projects [data-project-soon]'), 'More soon'],
          ['contact', page.locator('#contact .bg-surface-2').first(), 'contact frame'],
        ];
        for (const [id, locator, what] of checks) {
          const [box] = await boxes(locator);
          const available = await sectionWidth(id);
          expect(box.width / available, `${id} ${what}`).toBeGreaterThanOrEqual(0.95);
        }

        // About keeps its heading column: heading and text together span the container, and the
        // text runs to the container's right edge (no character cap).
        const [aboutTitle] = await boxes(page.locator('#about h2'));
        const [aboutBody] = await boxes(page.locator('#about [data-about-body]'));
        const aboutAvailable = await sectionWidth('about');
        expect(
          (aboutBody.right - aboutTitle.left) / aboutAvailable,
          'about span',
        ).toBeGreaterThanOrEqual(0.95);

        // The two project cards and the five stack groups together span the container too.
        for (const [id, selector] of [
          ['projects', '#projects [data-project]'],
          ['stack', '#stack [data-stack-group]'],
        ] as const) {
          const list = await boxes(page.locator(selector));
          const span = Math.max(...list.map((b) => b.right)) - Math.min(...list.map((b) => b.left));
          expect(span / (await sectionWidth(id)), `${id} span`).toBeGreaterThanOrEqual(0.95);
        }
      });
    });
  }
}
