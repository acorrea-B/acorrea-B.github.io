'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

import type { Tone } from '@/lib/content';
import type { TimelineItemView } from '@/lib/content/timeline';

import { Icon } from './icon';
import { Reveal } from './reveal';
import { RichText } from './rich-text';
import { buttonGhost, focusRing } from './styles';

/** Colour classes per tone, written out in full so the compiler sees every utility. */
const tones = {
  accent: { tint: 'bg-accent-wash text-accent-text', text: 'text-accent-text' },
  evidence: { tint: 'bg-evidence-wash text-evidence-text', text: 'text-evidence-text' },
  review: { tint: 'bg-review-wash text-review-text', text: 'text-review-text' },
  success: { tint: 'bg-success-wash text-success-text', text: 'text-success-text' },
} as const satisfies Record<Tone, { tint: string; text: string }>;

/**
 * The panel collapses only when the page is scripted (the `js` class from the head script), so
 * without JavaScript every role stays open and readable. Collapsed panels are `invisible`, which
 * takes them out of the accessibility tree and the tab order once the transition ends. Under
 * reduced motion the height snaps and only opacity fades.
 */
const panelClasses =
  'grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity,visibility] duration-(--duration-base) ease-(--ease-emphasized) motion-reduce:transition-[opacity,visibility] in-[.js]:data-[open=false]:invisible in-[.js]:data-[open=false]:grid-rows-[0fr] in-[.js]:data-[open=false]:opacity-0';

/**
 * The summary line stands in for the achievements while a role is collapsed, so it is shown only
 * when the page is scripted and the role is collapsed.
 */
const summaryClasses =
  'mt-8 hidden text-body-md font-normal text-ink-muted in-[.js]:group-aria-[expanded=false]:block';

/** Scroll-linked draw of the spine: fully drawn without JS or under reduced motion. */
const spineClasses =
  'absolute top-0 bottom-0 left-0 w-[3px] origin-top rounded-full bg-linear-to-b from-accent-fill to-evidence-text [transform:scaleY(var(--p,1))] in-[.js]:[--p:0] in-[.js]:motion-reduce:[--p:1]';

/** Subscription of a value that never changes (used only to tell server from client). */
const subscribeNever = () => () => {};

/**
 * Interactive work timeline. One role is open at a time: activating a role (click, tap, Enter or
 * Space) opens it and closes the others; activating the open role closes it. The Expand all
 * toggle (its label names the next action) opens every role and lets each be closed on its own; Collapse all closes
 * every role and returns to one open at a time. Opening never
 * depends on hover or focus, because the collapsing role above would slide the content from
 * under the pointer. Each role header is a real button inside a heading with aria-expanded and
 * aria-controls.
 */
export function Timeline({
  items,
  labels,
  heading,
}: {
  items: readonly TimelineItemView[];
  /** Text of the expand-all toggle; the toggle is not rendered without it. */
  labels?: { expand: string; collapse: string };
  /** Heading shown on the left of the toggle. */
  heading?: ReactNode;
}) {
  // False in the server markup and until the page hydrates: without JavaScript nothing collapses,
  // so the closed roles must not claim aria-expanded="false".
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const [all, setAll] = useState(false);
  const [openIds, setOpenIds] = useState<readonly number[]>(items[0] ? [items[0].id] : []);
  const hostRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const spine = spineRef.current;
    if (!host || !spine) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reduced.matches) {
        spine.style.setProperty('--p', '1');
        return;
      }
      const { top, height } = host.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight * 0.65 - top) / Math.max(1, height)));
      spine.style.setProperty('--p', progress.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /** With Expand all on, a role toggles on its own; otherwise one role is open at a time. */
  const toggleRole = (id: number) => {
    const isOpen = openIds.includes(id);
    if (all) setOpenIds(isOpen ? openIds.filter((x) => x !== id) : [...openIds, id]);
    else setOpenIds(isOpen ? [] : [id]);
  };
  const toggleAll = () => {
    setOpenIds(all ? [] : items.map((item) => item.id));
    setAll(!all);
  };

  return (
    <div>
      {(heading || labels) && (
        <div className="flex flex-wrap items-center justify-between gap-16 pb-16">
          {heading}
          {labels && (
            // Inert without JavaScript, where every role is already open: hidden then.
            <div className="hidden in-[.js]:block">
              <button type="button" data-tl-toggle onClick={toggleAll} className={buttonGhost}>
                <Icon name={all ? 'chevrons-down-up' : 'chevrons-up-down'} size={16} />
                <span>{all ? labels.collapse : labels.expand}</span>
              </button>
            </div>
          )}
        </div>
      )}
      <div ref={hostRef} className="relative">
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[21px] w-[3px] rounded-full bg-line"
        >
          <div data-spine ref={spineRef} className={`size-full ${spineClasses}`} />
        </div>
        <ol className="relative">
          {items.map((item, index) => {
            const open = openIds.includes(item.id);
            const tone = tones[item.tone];
            return (
              <li key={item.id} data-tl-item>
                <Reveal index={index} className="relative pb-24 pl-72 max-sm:pl-56">
                  <span
                    className={`absolute top-0 left-0 inline-flex size-44 items-center justify-center rounded-full ring-4 ring-canvas ${tone.tint}`}
                  >
                    <Icon name="building-2" size={20} />
                  </span>
                  <div className="rounded-cards border border-line bg-surface">
                    <h4>
                      <button
                        type="button"
                        id={`tl-b-${item.id}`}
                        aria-labelledby={`tl-t-${item.id}`}
                        aria-expanded={hydrated ? open : open || undefined}
                        aria-controls={`tl-p-${item.id}`}
                        onClick={() => toggleRole(item.id)}
                        className={`group flex w-full items-start justify-between gap-16 rounded-cards p-20 text-left max-sm:p-16 ${focusRing}`}
                      >
                        <span className="block min-w-0">
                          <span id={`tl-t-${item.id}`} className="block">
                            <span className="font-semibold">{item.role}</span>
                            <span className="text-ink-muted"> · </span>
                            <span data-tl-co className={`font-semibold ${tone.text}`}>
                              {item.company}
                            </span>
                          </span>
                          <span className="mt-4 flex flex-wrap items-center gap-x-12 gap-y-4 text-meta text-ink-muted">
                            <span data-tl-when>{item.when}</span>
                            <span
                              data-tl-duration
                              className={`inline-flex items-center gap-4 rounded-tags px-8 font-medium ${tone.tint}`}
                            >
                              <Icon name="clock" />
                              <span>{item.duration}</span>
                            </span>
                          </span>
                          <span className="mt-8 flex flex-wrap gap-8">
                            {item.stats.map((stat) => (
                              <span
                                key={stat}
                                data-tl-stat
                                className={`inline-flex rounded-tags px-12 py-4 text-label font-semibold ${tone.tint}`}
                              >
                                {stat}
                              </span>
                            ))}
                          </span>
                          <span className={summaryClasses}>{item.summary}</span>
                        </span>
                        <span
                          data-tl-chevron
                          className="mt-4 inline-flex text-ink-muted transition-transform duration-(--duration-base) group-aria-expanded:rotate-180 motion-reduce:transition-none"
                        >
                          <Icon name="chevron-down" size={20} />
                        </span>
                      </button>
                    </h4>
                    <div
                      id={`tl-p-${item.id}`}
                      data-tl-panel
                      data-open={open}
                      className={panelClasses}
                    >
                      <div className="overflow-hidden">
                        <div className="px-20 pb-20 max-sm:px-16 max-sm:pb-16">
                          <ul
                            data-tl-achievements
                            className="border-t border-line pt-16 lg:columns-2 lg:gap-x-32"
                          >
                            {item.achievements.map((nodes, k) => (
                              <li
                                key={k}
                                className="mb-8 flex break-inside-avoid items-start gap-8 text-body-md last:mb-0"
                              >
                                <span
                                  className={`mt-4 inline-flex size-20 shrink-0 items-center justify-center rounded-full ${tone.tint}`}
                                >
                                  <Icon name="check" />
                                </span>
                                <span>
                                  <RichText nodes={nodes} />
                                </span>
                              </li>
                            ))}
                          </ul>
                          <ul data-tl-tech className="mt-16 flex flex-wrap gap-8">
                            {item.tech.map((chip) => (
                              <li
                                key={chip}
                                className={`rounded-tags px-12 py-4 text-meta font-medium ${tone.tint}`}
                              >
                                {chip}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
