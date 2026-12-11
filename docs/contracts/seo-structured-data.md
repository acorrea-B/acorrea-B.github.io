# seo-structured-data@1.1.0

Per-locale metadata and JSON-LD of the static export. Site origin `https://acorrea-b.com`; `trailingSlash: true`
(`next.config.ts`), so every page URL ends in `/`. Locales: `en` (default), `es`. Depends on
`portfolio-content-data@1.1.0` for the name and links.

## 1. Per-locale metadata (`generateMetadata` of `app/[lang]/layout.tsx`; text in dictionary namespace `meta`)

`meta.title` (1..60 chars):

- en: `Janier Alejandro Banguera Correa | Senior Backend Engineer` (58)
- es: `Janier Alejandro Banguera Correa | Ingeniero Backend Senior` (59)

`meta.description` (1..155 chars):

- en: `Senior backend engineer: Python, serverless AWS, payments and fintech, AI harness engineering. Colombia (UTC-5), open to remote roles.` (134)
- es: `Ingeniero backend senior: Python, AWS serverless, pagos y fintech, AI harness engineering. Colombia (UTC-5), disponible para roles remotos.` (139)

`meta.jobTitle`: en `Senior Backend Engineer`, es `Ingeniero Backend Senior`.

Other fields:

| field                             | rule                                                                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metadataBase`                    | `https://acorrea-b.com`                                                                                                                                        |
| canonical                         | absolute and self-referencing: `https://acorrea-b.com/en/` and `https://acorrea-b.com/es/`                                                                     |
| hreflang (`alternates.languages`) | `en` = `https://acorrea-b.com/en/`, `es` = `https://acorrea-b.com/es/`, `x-default` = `https://acorrea-b.com/en/` (default locale); the same set on both pages |
| Open Graph                        | `type: website`, `siteName` = hero.name, `title`, `description`, `url` = canonical, `locale` `en_US` / `es_CO`, `alternateLocale` = the other                  |
| Twitter                           | `card: summary`, `title`, `description` (no image until the operator provides one; adding `images` is an additive change)                                      |
| robots                            | index, follow; no `noindex` anywhere                                                                                                                           |

Strings derive only from copy.json (`hero.role`, `hero.location`, `hero.available`); no new claims. The wording above is
the v1.1.0 default (a wording change is a patch); changing the limits or the URL scheme is a major change.

## 2. JSON-LD (one `<script type="application/ld+json">` per page, a single `@graph`)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://acorrea-b.com/<lang>/#person",
      "name": "Janier Alejandro Banguera Correa",
      "jobTitle": "<meta.jobTitle>",
      "url": "https://acorrea-b.com/<lang>/",
      "sameAs": [
        "https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/",
        "https://github.com/acorrea-B",
        "https://himalayas.app/@alejandrobcorrea"
      ],
      "knowsAbout": ["Python", "Serverless AWS", "Payments", "Fintech", "AI harness engineering"]
    },
    {
      "@type": "WebSite",
      "@id": "https://acorrea-b.com/<lang>/#website",
      "url": "https://acorrea-b.com/<lang>/",
      "name": "Janier Alejandro Banguera Correa",
      "inLanguage": "<lang>",
      "publisher": { "@id": "https://acorrea-b.com/<lang>/#person" }
    }
  ]
}
```

- `jobTitle` is read from dictionary key `meta.jobTitle`, never hard-coded in the component.
- `sameAs` is built from `content.contact.links`, never retyped.
- Forbidden properties: `telephone`, `email`, `address`, `birthDate`, `image` (until an image is supplied). The email
  and any phone never enter structured data.
- Escaping rule: serialize with `JSON.stringify`, then replace these five characters in the resulting string, before
  inlining, so no value can close the script tag or break the parser. Each replacement is the six literal characters
  backslash, `u` and four hex digits (valid JSON, decoded back by `JSON.parse`):

| character | code point | replacement = backslash, `u`, then these 4 hex digits |
| --------- | ---------- | ----------------------------------------------------- |
| `<`       | U+003C     | `003c`                                                |
| `>`       | U+003E     | `003e`                                                |
| `&`       | U+0026     | `0026`                                                |
| LS        | U+2028     | `2028`                                                |
| PS        | U+2029     | `2029`                                                |

For example, `<` becomes the six characters backslash, `u`, `0`, `0`, `3`, `c`.

```ts
const REPLACEMENTS: Readonly<Record<string, string>> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  [String.fromCharCode(0x2028)]: '\\u2028',
  [String.fromCharCode(0x2029)]: '\\u2029',
};
const escapeJsonLd = (json: string): string =>
  json.replace(
    new RegExp(`[<>&${String.fromCharCode(0x2028, 0x2029)}]`, 'g'),
    (c) => REPLACEMENTS[c],
  );
```

- The only component allowed to use `dangerouslySetInnerHTML` is `JsonLd`, which renders
  `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: escapeJsonLd(JSON.stringify(data)) }} />`.
  There is no other HTML path into the script.

## 3. Static export rules

- `app/[lang]/layout.tsx` exports `generateStaticParams` returning `en` and `es`, and `dynamicParams = false`; any other
  segment is a 404 at build time.
- `app/sitemap.ts` and `app/robots.ts` export `dynamic = 'force-static'` (required by `output: 'export'`). The sitemap
  lists `https://acorrea-b.com/en/` and `https://acorrea-b.com/es/`; robots allows all and points to
  `https://acorrea-b.com/sitemap.xml`.

## 4. Conformance tests (the implementer adds them; run on the metadata functions and the built `out/`)

1. For `en` and `es`: `title.length <= 60`, `description.length <= 155`, both non-empty and different per locale.
2. Canonical equals `https://acorrea-b.com/<lang>/`; the hreflang set is exactly `en`, `es`, `x-default`, all absolute, ending in `/`, identical on both pages; `x-default` equals the `en` URL.
3. `og:title`, `og:description`, `og:url`, `og:type=website`, `og:locale`, `twitter:card`, `twitter:title`, `twitter:description` are present in the built HTML of both pages; every URL starts with `https://acorrea-b.com/`. The built HTML of both pages (`out/en/index.html`, `out/es/index.html`) contains `<link rel="canonical">` and one `<link rel="alternate" hreflang>` for each of `en`, `es`, `x-default` with the exact URLs of section 1, not only in the metadata functions.
4. JSON-LD parses; `@graph` has exactly one `Person` and one `WebSite`; `name` equals "Janier Alejandro Banguera Correa"; `jobTitle` equals `meta.jobTitle` of the locale; `sameAs` equals the three contact links; no key `telephone` or `email` at any depth; the script text contains neither `aljyque95@gmail.com` nor `@gmail`.
5. Escaping: serializing an object whose values contain all five characters (`<`, `>`, `&`, U+2028, U+2029; for example `</script><b> & ` plus the two separators) through `escapeJsonLd` yields output with none of the five raw characters, contains each of the five replacement sequences of the table, and round-trips through `JSON.parse` to the original object. The script text in the built HTML contains no raw `<`, `>` or `&`.
6. The `lang` attribute of `<html>` equals the locale; no `noindex` robots tag.
7. `@id` values are per locale page: `https://acorrea-b.com/<lang>/#person` and `https://acorrea-b.com/<lang>/#website`; `publisher` references the page's own `#person`.
8. `out/sitemap.xml` lists exactly the two locale URLs and `out/robots.txt` exists and references the sitemap; the build fails if `generateStaticParams` is removed (no dynamic route).
