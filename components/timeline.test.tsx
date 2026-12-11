import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { timelineItems } from '@/lib/content/timeline';
import { getDictionary, locales } from '@/lib/i18n';

import { Timeline } from './timeline';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Timeline markup', () => {
  for (const lang of locales) {
    it(`renders every ${lang} role, with the first one expanded and the rest collapsed`, () => {
      const t = getDictionary(lang);
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(<Timeline items={timelineItems(t)} />);

      const items = host.querySelectorAll('[data-tl-item]');
      expect(items).toHaveLength(4);
      const buttons = [...host.querySelectorAll('button[aria-controls]')];
      expect(buttons).toHaveLength(4);
      // The server markup claims no collapsed state it cannot apply without JavaScript: the open
      // role says expanded, the others carry no aria-expanded until the page hydrates.
      expect(buttons.map((b) => b.getAttribute('aria-expanded'))).toEqual([
        'true',
        null,
        null,
        null,
      ]);
      for (const button of buttons) {
        // The accessible name is the short "role · company" title, not the whole header.
        const labelledby = button.getAttribute('aria-labelledby')!;
        expect(host.querySelector(`#${labelledby}`)?.textContent).toMatch(
          new RegExp(`^${t.timeline[1].role} · `),
        );
        const panel = host.querySelector(`#${button.getAttribute('aria-controls')}`);
        expect(panel, 'aria-controls points at a panel').not.toBeNull();
        expect(button.closest('h4'), 'the button sits in a heading').not.toBeNull();
      }
      // The achievements of every role are in the markup, so no-JS readers get them all.
      expect(host.querySelectorAll('[data-tl-achievements] > li')).toHaveLength(7 + 8 + 5 + 5);
      expect(host.textContent).toContain(t.timeline[2].co);
    });
  }

  it('renders rich pills as elements and no raw brackets', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<Timeline items={timelineItems(getDictionary('en'))} />);
    // timeline.1.a1, 2.a4, 2.a5, 2.a6 (two), 3.a1
    expect(host.querySelectorAll('[data-pill]')).toHaveLength(6);
    expect(host.textContent).not.toMatch(/\[\[|\]\]/);
  });

  it('keeps the spine and every icon decorative', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<Timeline items={timelineItems(getDictionary('en'))} />);
    expect(host.querySelector('[data-spine]')?.closest('[aria-hidden="true"]')).not.toBeNull();
    for (const svg of host.querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });
});

describe('Timeline behaviour', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() => root.render(<Timeline items={timelineItems(getDictionary('en'))} />));
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const buttons = () => [...container.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')];
  const states = () => buttons().map((b) => b.getAttribute('aria-expanded'));
  const panels = () => [...container.querySelectorAll<HTMLElement>('[data-tl-panel]')];

  it('opens a role on click and collapses the others (one open at a time)', () => {
    act(() => buttons()[2]!.click());
    expect(states()).toEqual(['false', 'false', 'true', 'false']);
    expect(panels().map((p) => p.dataset.open)).toEqual(['false', 'false', 'true', 'false']);
  });

  it('closes the open role when it is clicked again', () => {
    act(() => buttons()[0]!.click());
    expect(states()).toEqual(['false', 'false', 'false', 'false']);
    act(() => buttons()[0]!.click());
    expect(states()).toEqual(['true', 'false', 'false', 'false']);
  });

  it('does not open a role on hover or focus, only on activation', () => {
    const button = buttons()[1]!;
    act(() => {
      button.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));
      button.dispatchEvent(new MouseEvent('pointerenter'));
      button.focus();
    });
    expect(states()).toEqual(['true', 'false', 'false', 'false']);
    act(() => button.click());
    expect(states()).toEqual(['false', 'true', 'false', 'false']);
  });
});

describe('Timeline expand all', () => {
  let container: HTMLDivElement;
  let root: Root;
  const labels = { expand: 'Expand all', collapse: 'Collapse all' };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() =>
      root.render(
        <Timeline
          items={timelineItems(getDictionary('en'))}
          labels={labels}
          heading={<h3>Where I have worked</h3>}
        />,
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const toggle = () => container.querySelector<HTMLButtonElement>('button[data-tl-toggle]')!;
  const roles = () => [...container.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')];
  const states = () => roles().map((b) => b.getAttribute('aria-expanded'));

  it('renders a labelled toggle next to the heading; the label alone carries the state', () => {
    expect(toggle().textContent).toBe('Expand all');
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    expect(toggle().hasAttribute('aria-expanded')).toBe(false);
    expect(container.querySelector('h3')?.textContent).toBe('Where I have worked');
  });

  it('opens every role, then collapses every role', () => {
    act(() => toggle().click());
    expect(states()).toEqual(['true', 'true', 'true', 'true']);
    expect(toggle().textContent).toBe('Collapse all');
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    act(() => toggle().click());
    expect(states()).toEqual(['false', 'false', 'false', 'false']);
    expect(toggle().textContent).toBe('Expand all');
  });

  it('lets a role be closed on its own while all are open, and reopened', () => {
    act(() => toggle().click());
    act(() => roles()[1]!.click());
    expect(states()).toEqual(['true', 'false', 'true', 'true']);
    act(() => roles()[1]!.click());
    expect(states()).toEqual(['true', 'true', 'true', 'true']);
  });

  it('goes back to one open role at a time after Collapse all', () => {
    act(() => toggle().click());
    act(() => toggle().click());
    act(() => roles()[2]!.click());
    act(() => roles()[3]!.click());
    expect(states()).toEqual(['false', 'false', 'false', 'true']);
  });

  it('keeps the toggle in the tab order and operable from the keyboard', () => {
    expect(toggle().tabIndex).toBe(0);
    expect(toggle().type).toBe('button');
  });
});

describe('Timeline spine', () => {
  let container: HTMLDivElement;
  let root: Root;

  /** Renders with a stubbed prefers-reduced-motion query and returns the spine element. */
  function renderSpine(reduced: boolean) {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() => root.render(<Timeline items={timelineItems(getDictionary('en'))} />));
    return container.querySelector<HTMLElement>('[data-spine]')!;
  }

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('is fully drawn under reduced motion', () => {
    expect(renderSpine(true).style.getPropertyValue('--p')).toBe('1');
  });

  it('draws with the scroll position under full motion and redraws on scroll and resize', () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const spine = renderSpine(false);
    // jsdom has no layout: the host box is 0x0 at the top, so the spine is fully drawn there.
    expect(spine.style.getPropertyValue('--p')).toBe('1.000');

    // spine -> track -> host (the element whose box drives the progress)
    const host = spine.parentElement!.parentElement!;
    host.getBoundingClientRect = () => ({ top: 10_000, height: 100 }) as DOMRect;
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
    });
    expect(spine.style.getPropertyValue('--p')).toBe('0.000');
  });
});
