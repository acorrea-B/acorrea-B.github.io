'use client';

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';

/**
 * Hidden only when the page is scripted (`js` class from the head script) and the element has not
 * entered yet; entering plays card-in (opacity and a rise) with a capped stagger. Under
 * prefers-reduced-motion it plays fade-in instead: opacity only, 160ms, no delay, no transform.
 * Without JavaScript nothing is hidden. The layout never shifts.
 */
const motionClasses =
  'in-[.js]:data-[reveal=out]:opacity-0 data-[reveal=in]:animate-card-in motion-reduce:data-[reveal=in]:animate-fade-in';

/**
 * Stagger delay, set inline so it always follows the `animation` shorthand of the utilities above
 * (a class would sort before it and be reset). Under reduced motion --stagger-step is 0ms, so
 * the delay is 0 there too.
 */
const staggerDelay = 'calc(var(--stagger-step) * min(var(--i), var(--stagger-max)))';

type RevealProps = {
  children: ReactNode;
  /** Element to render; defaults to a div. */
  as?: ElementType;
  /** Position in a staggered group; the delay is capped by --stagger-max. */
  index?: number;
  className?: string;
};

/**
 * Reveals its content once, the first time it scrolls into view. The state lives in
 * `data-reveal="out" | "in"` and is written straight to the DOM, so entering never re-renders.
 */
export function Reveal({ children, as: Tag = 'div', index = 0, className = '' }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      node.dataset.reveal = 'in';
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.reveal = 'in';
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal="out"
      style={{ '--i': index, animationDelay: staggerDelay } as CSSProperties}
      className={`${motionClasses} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
