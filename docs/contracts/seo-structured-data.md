# seo-structured-data@1.0.0

Per-locale metadata and JSON-LD of the static export. Site origin `https://acorrea-b.com`; `trailingSlash: true`
(`next.config.ts`), so every page URL ends in `/`. Locales: `en` (default), `es`. Depends on
`portfolio-content-data@1.0.0` for the name and links.

## 1. Per-locale metadata (`generateMetadata` of `app/[lang]/layout.tsx`; text in dictionary namespace `meta`)

`meta.title` (1..60 chars):

- en: `Janier Alejandro Banguera Correa | Senior Backend Engineer` (58)
- es: `Janier Alejandro Banguera Correa | Ingeniero Backend Senior` (59)

`meta.description` (1..155 chars):

- en: `Senior backend engineer: Python, serverless AWS, payments and fintech, AI harness engineering. Colombia (UTC-5), open to remote roles.` (134)
- es: `Ingeniero backend senior: Python, AWS serverless, pagos y fintech, AI harness engineering. Colombia (UTC-5), disponible para roles remotos.` (139)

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
the v1.0.0 default (a wording change is a patch); changing the limits or the URL scheme is a major change.

## 2. JSON-LD (one `<script type="application/ld+json">` per page, a single `@graph`)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://acorrea-b.com/#person",
      "name": "Janier Alejandro Banguera Correa",
      "jobTitle": "<per locale>",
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
      "@id": "https://acorrea-b.com/#website",
      "url": "https://acorrea-b.com/<lang>/",
      "name": "Janier Alejandro Banguera Correa",
      "inLanguage": "<lang>",
      "publisher": { "@id": "https://acorrea-b.com/#person" }
    }
  ]
}
```

- `jobTitle`: "Senior Backend Engineer" (en), "Ingeniero Backend Senior" (es).
- `sameAs` is built from `content.contact.links`, never retyped.
- Forbidden properties: `telephone`, `email`, `address`, `birthDate`, `image` (until an image is supplied). The email
  and any phone never enter structured data.
- Escaping rule: serialize with `JSON.stringify`, then replace every `<` with `<`, `>` with `>`, `&` with
  `&` and U+2028/U+2029 with their `\u` escapes before inlining, so no value can close the script tag. There is no
  other HTML path into the script.

## 3. Conformance tests (the implementer adds them; run on the metadata functions and the built `out/`)

1. For `en` and `es`: `title.length <= 60`, `description.length <= 155`, both non-empty and different per locale.
2. Canonical equals `https://acorrea-b.com/<lang>/`; the hreflang set is exactly `en`, `es`, `x-default`, all absolute, ending in `/`, identical on both pages; `x-default` equals the `en` URL.
3. `og:title`, `og:description`, `og:url`, `og:type=website`, `og:locale`, `twitter:card`, `twitter:title`, `twitter:description` are present in the built HTML of both pages; every URL starts with `https://acorrea-b.com/`.
4. JSON-LD parses; `@graph` has exactly one `Person` and one `WebSite`; `name` equals "Janier Alejandro Banguera Correa"; `sameAs` equals the three contact links; no key `telephone` or `email` at any depth; the script text contains neither `aljyque95@gmail.com` nor `@gmail`.
5. Escaping: serializing an object with the value `</script><b>` yields no raw `<` in the output and round-trips through `JSON.parse` to the original.
6. The `lang` attribute of `<html>` equals the locale; no `noindex` robots tag.
