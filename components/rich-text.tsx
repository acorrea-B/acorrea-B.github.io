import type { RichNode } from '@/lib/content/rich';

/**
 * Renders parsed rich text: text nodes as React text (escaped, never HTML) and `[[pill]]` markers
 * as a highlighted inline pill. No HTML is ever injected on this path.
 */
export function RichText({ nodes }: { nodes: readonly RichNode[] }) {
  return (
    <>
      {nodes.map((node, index) =>
        node.kind === 'pill' ? (
          <span
            key={index}
            data-pill
            className="mx-4 inline-flex rounded-tags bg-accent-wash px-8 text-label font-semibold text-accent-text"
          >
            {node.text}
          </span>
        ) : (
          node.text
        ),
      )}
    </>
  );
}
