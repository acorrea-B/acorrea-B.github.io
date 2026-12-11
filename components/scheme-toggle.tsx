'use client';

import { useSyncExternalStore } from 'react';

import {
  chooseScheme,
  getSchemeSnapshot,
  schemes,
  subscribeScheme,
  type Scheme,
} from '@/lib/scheme';

import { Icon, type IconName } from './icon';

const schemeIcons: Record<Scheme, IconName> = { system: 'monitor', light: 'sun', dark: 'moon' };

/** The server and the hydration pass render every segment unchecked: no mismatch, no shift. */
const getServerSnapshot = (): Scheme | null => null;

/**
 * System / light / dark as a native radio group: arrow keys move the selection, Tab leaves the
 * group (one tab stop). Each segment is a 44px target; the checked one is filled and the choice is
 * stored in localStorage and mirrored in other tabs.
 */
export function SchemeToggle({ labels }: { labels: Record<Scheme | 'label', string> }) {
  const current = useSyncExternalStore<Scheme | null>(
    subscribeScheme,
    getSchemeSnapshot,
    getServerSnapshot,
  );

  return (
    <div
      role="radiogroup"
      aria-label={labels.label}
      className="inline-flex items-center gap-4 rounded-buttons border border-line-strong p-4"
    >
      {schemes.map((scheme) => (
        <label key={scheme} className="inline-flex cursor-pointer">
          <input
            type="radio"
            name="scheme"
            value={scheme}
            checked={current === scheme}
            onChange={() => chooseScheme(scheme)}
            className="peer sr-only"
          />
          <span className="inline-flex min-h-44 min-w-44 items-center justify-center rounded-buttons text-ink-muted transition-colors duration-(--duration-short) ease-(--ease-standard) peer-checked:bg-action peer-checked:text-action-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring hover:text-ink peer-checked:hover:text-action-fg">
            <Icon name={schemeIcons[scheme]} />
            <span className="sr-only">{labels[scheme]}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
