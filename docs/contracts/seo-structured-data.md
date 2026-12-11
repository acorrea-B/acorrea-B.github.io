# seo-structured-data@1.2.0

Changes in 1.2.0 (minor, additive; aligns the contract with the site on main and the planned T6 fixes): a generated
per-locale Open Graph image is allowed (section 1.1); the `dangerouslySetInnerHTML` rule becomes a two-file allowlist
(C-3); the root page is defined (section 3.1, C-4/S-4); post-deploy verification expectations are added (section 5).

Per-locale metadata and JSON-LD of the static export. Site origin `https://acorrea-b.com`; `trailingSlash: true`
(`next.config.ts`), so every page URL ends in `/`. Locales: `en` (default), `es`. Depends on
`portfolio-content-data@1.2.0` for the name and links.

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
| Open Graph                        | `type: website`, `siteName` = hero.name, `title`, `description`, `url` = canonical, `locale` `en_US` / `es_CO`, `alternateLocale` = the other, `images` (1.1)  |
| Twitter                           | `card: summary_large_image`, `title`, `description`, `images` = the locale image of section 1.1                                                                |
| robots                            | index, follow; no `noindex` anywhere                                                                                                                           |

Strings derive only from copy.json (`hero.role`, `hero.location`, `hero.available`); no new claims. The wording above is
the v1.1.0 default, unchanged in 1.2.0 (a wording change is a patch); changing the limits or the URL scheme is a major change.

### 1.1 Open Graph image (generated, per locale)

- Served at `https://acorrea-b.com/<lang>/og.png` for `en` and `es`, generated at build time (static export), not a
  hand-placed asset.
- Format: PNG, 1200x630, content-type `image/png`.
- Content: the full name `Janier Alejandro Banguera Correa` and the localized role (`meta.jobTitle`). No monogram, no
  watermark, no other claim.
- `og:image` (with `og:image:width` 1200 and `og:image:height` 630) and `twitter:image` carry the absolute URL above of
  the page's own locale; `twitter:card` is `summary_large_image`.
- Alt text (`og:image:alt`, `twitter:image:alt`) may be language-neutral, the name `Janier Alejandro Banguera Correa`,
  because the static-export image route cannot receive the locale text for alt (S-3).
- The image stays forbidden in JSON-LD (section 2): no `image` key at any depth.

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
- Forbidden properties: `telephone`, `email`, `address`, `birthDate`, `image` (the Open Graph image is not part of structured data). The email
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

- `dangerouslySetInnerHTML` is allowed in exactly two files, the allowlist of `portfolio-content-data@1.2.0` (C-3):
  `components/json-ld.tsx` (`JsonLd`), which renders
  `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: escapeJsonLd(JSON.stringify(data)) }} />`, and
  `app/[lang]/layout.tsx` (the constant color-scheme init script, with no user or content data). No other file, and no
  other HTML path into the JSON-LD script.

## 3. Static export rules

- `app/[lang]/layout.tsx` exports `generateStaticParams` returning `en` and `es`, and `dynamicParams = false`; any other
  segment is a 404 at build time.
- `app/sitemap.ts` and `app/robots.ts` export `dynamic = 'force-static'` (required by `output: 'export'`). The sitemap
  lists `https://acorrea-b.com/en/` and `https://acorrea-b.com/es/`; robots allows all and points to
  `https://acorrea-b.com/sitemap.xml`.

### 3.1 Root page `/` (C-4/S-4)

`/` is a static language switch, not content:

- Client script: `location.replace` by `navigator.languages[0]`: a value starting with `es` goes to `/es/`, anything
  else to `/en/`.
- `<noscript>` with a meta refresh to `/en/`; visible links to both `/en/` and `/es/`.
- Canonical `https://acorrea-b.com/en/`; hreflang `en`, `es`, `x-default` as in section 1 (`x-default` = `/en/`).
- Share meta: `og:*` and `twitter:*` as in section 1 for `en`, with `og:image` and `twitter:image` pointing to
  `https://acorrea-b.com/en/og.png`.
- No personal data: no email, no phone. This closes E1 of `portfolio-content-data@1.2.0` (`public/` carries no email).
- Not listed in the sitemap (section 3 stays exactly the two locale URLs).

## 4. Conformance tests (the implementer adds them; run on the metadata functions and the built `out/`)

1. For `en` and `es`: `title.length <= 60`, `description.length <= 155`, both non-empty and different per locale.
2. Canonical equals `https://acorrea-b.com/<lang>/`; the hreflang set is exactly `en`, `es`, `x-default`, all absolute, ending in `/`, identical on both pages; `x-default` equals the `en` URL.
3. `og:title`, `og:description`, `og:url`, `og:type=website`, `og:locale`, `twitter:card`, `twitter:title`, `twitter:description` are present in the built HTML of both pages; every URL starts with `https://acorrea-b.com/`. The built HTML of both pages (`out/en/index.html`, `out/es/index.html`) contains `<link rel="canonical">` and one `<link rel="alternate" hreflang>` for each of `en`, `es`, `x-default` with the exact URLs of section 1, not only in the metadata functions.
4. JSON-LD parses; `@graph` has exactly one `Person` and one `WebSite`; `name` equals "Janier Alejandro Banguera Correa"; `jobTitle` equals `meta.jobTitle` of the locale; `sameAs` equals the three contact links; no key `telephone` or `email` at any depth; the script text contains neither `aljyque95@gmail.com` nor `@gmail`.
5. Escaping: serializing an object whose values contain all five characters (`<`, `>`, `&`, U+2028, U+2029; for example `</script><b> & ` plus the two separators) through `escapeJsonLd` yields output with none of the five raw characters, contains each of the five replacement sequences of the table, and round-trips through `JSON.parse` to the original object. The script text in the built HTML contains no raw `<`, `>` or `&`.
6. The `lang` attribute of `<html>` equals the locale; no `noindex` robots tag.
7. `@id` values are per locale page: `https://acorrea-b.com/<lang>/#person` and `https://acorrea-b.com/<lang>/#website`; `publisher` references the page's own `#person`.
8. `out/sitemap.xml` lists exactly the two locale URLs and `out/robots.txt` exists and references the sitemap; the build fails if `generateStaticParams` is removed (no dynamic route).
9. Open Graph image: `out/en/og.png` and `out/es/og.png` exist and are PNG of 1200x630; `og:image` and `twitter:image` of each page equal that page's own `https://acorrea-b.com/<lang>/og.png`; `twitter:card` is `summary_large_image`; no `image` key at any depth of the JSON-LD.
10. `dangerouslySetInnerHTML` occurs only in `components/json-ld.tsx` and `app/[lang]/layout.tsx`.
11. Root page: `out/index.html` contains the `location.replace` switch, a `<noscript>` refresh to `/en/`, links to `/en/` and `/es/`, canonical `https://acorrea-b.com/en/`, the three hreflang links, `og:image` and `twitter:image` = `https://acorrea-b.com/en/og.png`, and neither the email nor a phone pattern; `out/sitemap.xml` does not list `https://acorrea-b.com/`.

## 5. Post-deploy verification (against `https://acorrea-b.com`)

`/`, `/en/`, `/es/`, `/sitemap.xml` and `/robots.txt` answer HTTP 200; `/en/og.png` and `/es/og.png` answer 200 with
content-type `image/png`.
