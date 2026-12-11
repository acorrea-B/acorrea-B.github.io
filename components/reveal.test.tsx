import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Reveal } from './reveal';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

/** A controllable IntersectionObserver: tests decide when a target enters the viewport. */
class FakeObserver {
  static instances: FakeObserver[] = [];
  observed = new Set<Element>();
  disconnected = false;

  constructor(private readonly callback: Callback) {
    FakeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.observed.add(target);
  }

  unobserve(target: Element) {
    this.observed.delete(target);
  }

  disconnect() {
    this.disconnected = true;
  }

  trigger(target: Element, isIntersecting: boolean) {
    this.callback([{ target, isIntersecting }]);
  }
}

describe('Reveal', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    FakeObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  const node = () => container.firstElementChild as HTMLElement;

  it('starts out, enters once when it intersects and then stops observing', () => {
    act(() => root.render(<Reveal>content</Reveal>));
    expect(node().dataset.reveal).toBe('out');
    const [observer] = FakeObserver.instances;
    expect(observer.observed.has(node())).toBe(true);

    act(() => observer.trigger(node(), false));
    expect(node().dataset.reveal).toBe('out');

    act(() => observer.trigger(node(), true));
    expect(node().dataset.reveal).toBe('in');
    expect(observer.observed.has(node())).toBe(false);
  });

  it('shows the content at once when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    act(() => root.render(<Reveal>content</Reveal>));
    expect(node().dataset.reveal).toBe('in');
  });

  it('renders the requested tag, class and stagger index, hidden only when scripted', () => {
    act(() =>
      root.render(
        <Reveal as="li" index={3} className="extra">
          item
        </Reveal>,
      ),
    );
    expect(node().tagName).toBe('LI');
    expect(node().style.getPropertyValue('--i')).toBe('3');
    expect(node().className).toContain('extra');
    // The hidden state is gated on the js class; reduced motion swaps in the opacity-only fade.
    expect(node().className).toContain('in-[.js]:data-[reveal=out]:opacity-0');
    expect(node().className).toContain('motion-reduce:data-[reveal=in]:animate-fade-in');
  });

  it('disconnects the observer on unmount', () => {
    act(() => root.render(<Reveal>content</Reveal>));
    const [observer] = FakeObserver.instances;
    act(() => root.unmount());
    expect(observer.disconnected).toBe(true);
    root = createRoot(container);
  });
});
