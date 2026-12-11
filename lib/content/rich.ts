/** A node of a parsed rich-text value: plain text, or a highlighted `[[pill]]`. */
export type RichNode = { readonly kind: 'text' | 'pill'; readonly text: string };

/** Thrown by {@link parseRich} when a value has malformed `[[ ]]` markers. */
export class RichTextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RichTextError';
  }
}

const open = '[[';
const close = ']]';

/**
 * Splits a dictionary value on `[[pill]]` markers into text and pill nodes, in order, with no
 * empty text nodes. It never returns partial output: an unclosed `[[`, a stray `]]`, a nested
 * marker or an empty marker throws {@link RichTextError}. The result never contains `[[` or `]]`.
 */
export function parseRich(value: string): readonly RichNode[] {
  const nodes: RichNode[] = [];
  let cursor = 0;

  while (cursor < value.length) {
    const start = value.indexOf(open, cursor);
    const stray = value.indexOf(close, cursor);

    if (start === -1 || (stray !== -1 && stray < start)) {
      if (stray !== -1) throw new RichTextError(`Unmatched "]]" at ${stray} in "${value}"`);
      nodes.push({ kind: 'text', text: value.slice(cursor) });
      break;
    }

    const end = value.indexOf(close, start + open.length);
    if (end === -1) throw new RichTextError(`Unclosed "[[" at ${start} in "${value}"`);
    const inner = value.slice(start + open.length, end);
    if (inner.includes(open)) throw new RichTextError(`Nested marker at ${start} in "${value}"`);
    if (inner === '') throw new RichTextError(`Empty marker at ${start} in "${value}"`);

    if (start > cursor) nodes.push({ kind: 'text', text: value.slice(cursor, start) });
    nodes.push({ kind: 'pill', text: inner });
    cursor = end + close.length;
  }

  return nodes;
}
