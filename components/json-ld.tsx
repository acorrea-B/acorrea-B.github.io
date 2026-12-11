const REPLACEMENTS: Readonly<Record<string, string>> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  [String.fromCharCode(0x2028)]: '\\u2028',
  [String.fromCharCode(0x2029)]: '\\u2029',
};

/** Escapes the five characters that could close the script tag or break the parser. */
export const escapeJsonLd = (json: string): string =>
  json.replace(
    new RegExp(`[<>&${String.fromCharCode(0x2028, 0x2029)}]`, 'g'),
    (c) => REPLACEMENTS[c],
  );

/**
 * The single ld+json script of a page. This is the only component, besides the pre-paint
 * scheme script of the layout, allowed to use dangerouslySetInnerHTML (seo-structured-data@1.1.0).
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: escapeJsonLd(JSON.stringify(data)) }}
    />
  );
}
