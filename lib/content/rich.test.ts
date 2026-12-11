import { describe, expect, it } from 'vitest';

import { parseRich, RichTextError } from './rich';

describe('parseRich', () => {
  it('returns one text node for a value without markers', () => {
    expect(parseRich('plain value')).toEqual([{ kind: 'text', text: 'plain value' }]);
  });

  it('splits text and pills in order, with no empty text nodes', () => {
    expect(parseRich('Cut by [[99%]].')).toEqual([
      { kind: 'text', text: 'Cut by ' },
      { kind: 'pill', text: '99%' },
      { kind: 'text', text: '.' },
    ]);
    expect(parseRich('[[a]][[b]]')).toEqual([
      { kind: 'pill', text: 'a' },
      { kind: 'pill', text: 'b' },
    ]);
  });

  it('keeps a lone bracket as text', () => {
    expect(parseRich('see [1] and [[x]]')).toEqual([
      { kind: 'text', text: 'see [1] and ' },
      { kind: 'pill', text: 'x' },
    ]);
  });

  it.each([
    ['an unclosed [[', 'a [[b'],
    ['a stray ]]', 'a]] b'],
    ['a stray ]] after a pill', '[[a]] b ]]'],
    ['a nested marker', '[[a [[b]] c]]'],
    ['an empty marker', 'x [[]] y'],
  ])('throws RichTextError on %s and never returns partial output', (_name, value) => {
    expect(() => parseRich(value)).toThrow(RichTextError);
  });

  it('never leaves brackets in a node after a successful parse', () => {
    for (const node of parseRich('[[a]] b [[c]] d')) {
      expect(node.text).not.toMatch(/\[\[|\]\]/);
    }
  });
});
