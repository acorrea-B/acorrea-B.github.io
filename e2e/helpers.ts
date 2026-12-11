import type { Locator, Page } from '@playwright/test';

/** The three viewports every UI PR is checked at, and the two locales. */
export const widths = [375, 768, 1280] as const;
export const langs = ['en', 'es'] as const;

/** Waits until every reveal item in the first viewport has entered and finished fading in. */
export async function settle(page: Page) {
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
      .filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.9)
      .every((el) => el.dataset.reveal === 'in' && getComputedStyle(el).opacity === '1'),
  );
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running'),
  );
}

/**
 * Reads the whole page through in 100px steps so every scroll-revealed item enters (an item that
 * is jumped over is revealed only when it is scrolled back into view), then waits for the
 * animations to end and returns to the top.
 */
export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 100) {
      window.scrollTo(0, y);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  });
  // Items the fast pass skipped are scrolled to until they have entered (state, not time).
  await page.waitForFunction(() => {
    const pending = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
      (el) => el.dataset.reveal !== 'in' || getComputedStyle(el).opacity !== '1',
    );
    pending[0]?.scrollIntoView({ block: 'center' });
    return pending.length === 0;
  });
  await page.evaluate(() => window.scrollTo(0, 0));
}

/** Horizontal overflow of the document in CSS px; must be 0 or less. */
export const overflowX = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Relative luminance contrast of an element's text against its first opaque ancestor background. */
export function contrastOf(locator: Locator): Promise<number> {
  return locator.evaluate((el) => {
    /** Reads any computed colour (rgb, rgba or color(srgb ...)) as [r, g, b, a] in 0..255. */
    const read = (value: string): [number, number, number, number] => {
      const canvas = document.createElement('canvas').getContext('2d')!;
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = value;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
      return [r!, g!, b!, a! / 255];
    };
    const luminance = ([r, g, b]: number[]) => {
      const lin = (c: number) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
    };
    let node: Element | null = el;
    let background: [number, number, number, number] = [255, 255, 255, 1];
    while (node) {
      const candidate = read(getComputedStyle(node).backgroundColor);
      if (candidate[3] > 0.99) {
        background = candidate;
        break;
      }
      node = node.parentElement;
    }
    const foreground = read(getComputedStyle(el).color);
    const [hi, lo] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (hi! + 0.05) / (lo! + 0.05);
  });
}
