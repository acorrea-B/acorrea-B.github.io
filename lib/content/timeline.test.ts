import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';

import { content } from './index';
import { RichTextError } from './rich';
import { timelineItems } from './timeline';

describe('timelineItems', () => {
  for (const locale of locales) {
    it(`builds the four ${locale} items from the dictionary and the data module`, () => {
      const t = getDictionary(locale);
      const items = timelineItems(t);

      expect(items.map((i) => i.id)).toEqual([1, 2, 3, 4]);
      expect(items.map((i) => i.tone)).toEqual(content.timeline.map((e) => e.tone));
      items.forEach((item, index) => {
        const entry = content.timeline[index]!;
        expect(item.achievements).toHaveLength(entry.achievements);
        expect(item.stats).toHaveLength(entry.stats);
        expect(item.tech).toEqual(entry.tech);
        expect(item.role).toBe(t.timeline[entry.id].role);
        expect(item.company).toBe(t.timeline[entry.id].co);
        expect(item.when).toBe(t.timeline[entry.id].when);
        expect(item.duration).toBe(t.timeline[entry.id].dur);
        expect(item.summary).toBe(t.timeline[entry.id].s);
      });
    });
  }

  it('parses the rich markers into pill nodes and keeps the U+2212 stat as text', () => {
    const items = timelineItems(getDictionary('en'));
    const second = items[1]!;
    expect(second.achievements[3]).toEqual([
      { kind: 'text', text: 'Cut backend infrastructure costs by ' },
      { kind: 'pill', text: '99%' },
      { kind: 'text', text: '.' },
    ]);
    expect(second.stats[0]).toBe('−99% infra cost');
    for (const item of items) {
      for (const nodes of item.achievements) {
        for (const node of nodes) expect(node.text).not.toMatch(/\[\[|\]\]/);
      }
    }
  });

  it('throws a RichTextError naming the key when a dictionary entry is missing', () => {
    const t = structuredClone(getDictionary('en')) as unknown as {
      timeline: Record<number, Record<string, string>>;
    };
    delete t.timeline[2]!.a3;
    expect(() => timelineItems(t as never)).toThrow(RichTextError);
    expect(() => timelineItems(t as never)).toThrow(/timeline\.2\.a3/);
  });
});
