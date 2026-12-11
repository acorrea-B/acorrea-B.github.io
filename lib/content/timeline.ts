import type { Dictionary } from '@/lib/i18n';

import { content, type Tone } from './index';
import { parseRich, type RichNode } from './rich';

/** Everything the timeline renders for one role, resolved for one locale (serializable). */
export interface TimelineItemView {
  readonly id: 1 | 2 | 3 | 4;
  readonly tone: Tone;
  readonly role: string;
  readonly company: string;
  readonly when: string;
  readonly duration: string;
  /** Collapsed-state summary line. */
  readonly summary: string;
  /** Headline numbers, shown as chips; plain text. */
  readonly stats: readonly string[];
  /** One parsed rich-text value per achievement, in order. */
  readonly achievements: readonly (readonly RichNode[])[];
  /** Proper-noun chips, never translated. */
  readonly tech: readonly string[];
}

/** Reads `<prefix>1..<count>` keys of a dictionary node in order. */
function numbered(node: Record<string, string>, prefix: 'a' | 'st', count: number): string[] {
  return Array.from({ length: count }, (_, index) => node[`${prefix}${index + 1}`] as string);
}

/**
 * Joins the data module (tones, tech, counts) with a locale's dictionary into the timeline view
 * model. Achievements are parsed here, on the server, so the client only maps nodes to elements;
 * a malformed `[[ ]]` marker throws RichTextError at build time instead of shipping.
 */
export function timelineItems(dictionary: Dictionary): readonly TimelineItemView[] {
  return content.timeline.map((entry) => {
    const text = dictionary.timeline[entry.id];
    const node = text as unknown as Record<string, string>;
    return {
      id: entry.id,
      tone: entry.tone,
      role: text.role,
      company: text.co,
      when: text.when,
      duration: text.dur,
      summary: text.s,
      stats: numbered(node, 'st', entry.stats),
      achievements: numbered(node, 'a', entry.achievements).map(parseRich),
      tech: entry.tech,
    };
  });
}
