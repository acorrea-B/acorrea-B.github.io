# portfolio-content-data@1.2.0

Changes in 1.2.0 (minor, no data shape change; settles contract-validation findings OUT-3 and OUT-6): section 4 and test 7
allow `dangerouslySetInnerHTML` in exactly two files; test 6 is scoped per tree and declares the Next flight payload
tolerated; the built-HTML email check covers visible text and hrefs only.

Typed shape of the non-translatable content module (`lib/content`) plus the dictionary namespaces
(`lib/i18n/{en,es}.json`). Rule of the split: anything a person reads is in the dictionary (both locales); anything that
is a fact independent of language (URLs, tones, counts, tech names, email) is in `lib/content`.

## 1. Data module `lib/content` (TypeScript strict, readonly)

```ts
export type Tone = 'accent' | 'evidence' | 'review' | 'success'; // tokens --color-{tone}-text / -wash

export interface TimelineEntry {
  readonly id: 1 | 2 | 3 | 4; // dictionary path timeline.<id>
  readonly tone: Tone;
  readonly tech: readonly string[]; // chips; proper nouns, not translated
  readonly achievements: number; // count of keys timeline.<id>.a<k>, k = 1..achievements
  readonly stats: number; // count of keys timeline.<id>.st<k>
}
/** A chip: a proper noun shown as is, or a translatable term resolved from the dictionary. */
export type Chip = string | { readonly term: string }; // term = dictionary path stack.terms.<term>
export interface Project {
  readonly id: 1 | 2; // dictionary path projects.<id>
  readonly tech: readonly Chip[];
  readonly url: string | null; // null = no public link (renders projects.nolink)
}
export interface StackGroup {
  readonly id: 'g1' | 'g2' | 'g3' | 'g4' | 'g5';
  readonly items: readonly Chip[];
}
export interface ContactLink {
  readonly kind: 'linkedin' | 'github' | 'himalayas';
  readonly url: string;
}
export interface Content {
  readonly timeline: readonly [TimelineEntry, TimelineEntry, TimelineEntry, TimelineEntry];
  readonly projects: readonly [Project, Project]; // the "More soon" card has no data (projects.soon.*)
  readonly stack: readonly [StackGroup, StackGroup, StackGroup, StackGroup, StackGroup];
  readonly contact: {
    readonly email: string;
    // exactly three links, in this order: linkedin, github, himalayas
    readonly links: readonly [ContactLink, ContactLink, ContactLink];
  };
  // href: root-relative path of a file under public/ (starts with "/", ends with ".pdf", no scheme, no host)
  readonly cv: { readonly href: string } | null; // null until the operator supplies the PDF
}
```

There is no `phone`, `tel`, `mobile` or `whatsapp` field, here or in any dictionary.

## 2. Values (v1.2.0)

| field         | value                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| timeline 1    | tone `accent`, achievements 7, stats 1; tech Python, Django, AWS KMS, Secrets Manager, S3, Kubernetes (EKS), Docker, PCI DSS                                                           |
| timeline 2    | tone `evidence`, achievements 8, stats 3; tech Python, AWS CDK, ECS, Lambda, API Gateway, S3, SQS, EventBridge, Terraform, PostgreSQL, MongoDB, Protobuf, Adyen                        |
| timeline 3    | tone `review`, achievements 5, stats 1; tech Python, Ruby, PostgreSQL, Oracle, Pytest, RSpec, Jenkins, GitHub Actions, Mercado Pago                                                    |
| timeline 4    | tone `success`, achievements 5, stats 1; tech Python, Django, FastAPI, Flask, Java, Vue.js, AWS Lambda, API Gateway, DynamoDB, EC2, QLDB, Cognito, Rekognition, S3, SAM, REST, GraphQL |
| project 1     | url `https://profile.acorrea-b.com/`; tech Rust (Axum), Ollama, Supabase, Next.js, Scaleway Functions, Cloudflare, GitHub Actions                                                      |
| project 2     | url `null`; tech Go, term `multiAgent`, Claude Code, Codex, Gemini                                                                                                                     |
| stack g1      | Python, Django, FastAPI, Flask, REST, GraphQL                                                                                                                                          |
| stack g2      | AWS Lambda, API Gateway, S3, DynamoDB, SQS, EventBridge, KMS, AWS SAM, CDK, Terraform, PostgreSQL, MongoDB, Docker, Kubernetes (EKS)                                                   |
| stack g3      | Pytest, GitHub Actions, Jenkins, terms `idempotency`, `webhooks`, `reconciliation`, PCI DSS                                                                                            |
| stack g4      | terms `aiHarnessEngineering`, `llmAgents`, `llmEvals`                                                                                                                                  |
| stack g5      | Go, Rust, TypeScript                                                                                                                                                                   |
| contact.email | `aljyque95@gmail.com` (the only place it may appear in source)                                                                                                                         |
| contact.links | linkedin `https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/`; github `https://github.com/acorrea-B`; himalayas `https://himalayas.app/@alejandrobcorrea`          |
| cv            | `null`                                                                                                                                                                                 |

External links open with `target="_blank" rel="noopener noreferrer"` and an sr-only "(opens in a new tab)"
(`projects.newtab`). The email renders as a `mailto:` link with the address as visible text, built from
`contact.email`. When `cv` is `null` the CV button is not rendered (no dead link); `contact.cv` stays in both
dictionaries. The English values of the seven terms are the strings of copy.json ("Multi-agent", "Idempotency",
"Webhooks", "Reconciliation", "AI harness engineering", "LLM agents", "LLM evals"); the Spanish values are written by the
implementer and reviewed by the operator, never left equal to a missing key.

## 3. Dictionary namespaces (nested; both locales carry every key; values from copy.json, flat key to nested path)

| namespace                                        | keys (copy.json source key)                                                                                                                                                                                                  |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero`                                           | `name` = "Janier Alejandro Banguera Correa", `role`, `location`, `available` ("Open to remote roles" / "Disponible para roles remotos"), `lead`, `stat.1..3.{v,l}` (7+ years; 10M+ users; −99% with U+2212, as in copy.json) |
| `timeline`                                       | `title`, `expand`, `collapse`; per entry 1..4: `role`, `co`, `when`, `dur`, `s` (summary), `a1..aN`, `st1..stM` (N, M from the data module)                                                                                  |
| `projects`                                       | `eyebrow`/`title`/`lead` (`pp.*`), `selected.{eyebrow,title,all}` (`sel.*`), `1..2.{t,when,b,status}`, `nolink`, `visit`, `newtab`, `soon.{t,b}`                                                                             |
| `experience`                                     | `eyebrow`, `title`, `1..3.{t,b}` (`exp.*`)                                                                                                                                                                                   |
| `stack`                                          | `eyebrow`, `title`, `g1..g5`, `languages.{t,b}` (`lang.t`, `lang.b`: Spanish native, English B1), `terms.{multiAgent,idempotency,webhooks,reconciliation,aiHarnessEngineering,llmAgents,llmEvals}`                           |
| `education`                                      | `eyebrow`, `title`, `1..2.{t,s,when}` (`edu.*`)                                                                                                                                                                              |
| `about`                                          | `eyebrow`, `title`, `body` (rich text, section 4)                                                                                                                                                                            |
| `contact`                                        | `eyebrow`, `title`, `lead`, `email`, `cv`, `linkedin`, `github`, `himalayas`, `website`                                                                                                                                      |
| `nav`, `scheme`, `lang`, `cta`, `footer`, `meta` | chrome strings from copy.json (`nav.*`, `scheme.*`, `lang.label`, `cta.*`, `footer.*`); `meta` is owned by seo-structured-data; `footer.copy` = "© {year} Janier Alejandro Banguera Correa" in both locales                  |

Resolved conflicts and gaps:

- copy.json has `contact.email` = "Email — pending". The operator supplied the address, so the label values are "Email"
  (en) and "Correo" (es).
- `contact.website` has no URL in any source: the key exists for parity but nothing renders it until a URL is supplied
  (additive minor bump).
- Prototype-only keys (`bar.*`, `motion.*`, `screen.*`, `ph.note`, and `brand.name`, a duplicate of `hero.name`) are not
  part of the product and must not be copied.
- `footer.copy` in copy.json hard-codes 2026. The contract replaces it with the `{year}` placeholder, filled at build
  time with the build's year (`new Date().getFullYear()` in the server component of the static export), so the
  footer never goes stale.

## 4. Rich text: `[[pill]]` markers

Values of `about.body` and `timeline.<id>.a<k>` may contain `[[text]]`. A pure function
`parseRich(value: string): readonly ({ kind: 'text'; text: string } | { kind: 'pill'; text: string })[]` splits on
`\[\[(.+?)\]\]`; the renderer maps `pill` to a React element (a styled `<mark>` or `<span>`) and `text` to a text node.
Error path: `parseRich` throws a `RichTextError` (it never returns partial output) when a `[[` has no `]]`, a `]]` has
no `[[`, a marker is nested (`[[a [[b]] c]]`) or a marker is empty (`[[]]`). After a successful parse, no `text` or
`pill` node contains `[[` or `]]`. The same key in `en` and `es` has the same number of pills.

`dangerouslySetInnerHTML` is banned in the rich-text renderer and in every component that renders dictionary values.
The only allowed uses in the whole repository are exactly two files: (1) `components/json-ld.tsx` (`JsonLd`, see
seo-structured-data), which inlines the output of `escapeJsonLd`; and (2) `app/[lang]/layout.tsx`, for the constant
pre-paint scheme script (`schemeInitScript` from `lib/scheme.ts`), which has no interpolation except the constant storage
key. Nothing else. There is never HTML in a dictionary value.

## 5. Conformance tests (the implementer adds them; they run in the project's Podman `make test`)

1. Parity: `keyPaths(en)` equals `keyPaths(es)` (existing helper in `lib/i18n`); no empty string values.
2. Counts: per timeline entry the dictionary has exactly `achievements` keys `a1..aN` and `stats` keys `st1..stM`, in both locales; `hero.stat` has 3; `projects.1..2`, `education.1..2`, `stack.g1..g5` exist; `timeline` has 4 entries, `stack` 5 groups.
3. Tone: every `tone` is one of the four tokens; the entries use accent, evidence, review, success in that order.
4. No "Alex": `/\bAlex\b/i` matches nothing in the dictionaries, `lib/content` or the built HTML; `hero.name` equals "Janier Alejandro Banguera Correa" in both locales.
5. No phone: no data or dictionary key named `phone|tel|telephone|mobile|whatsapp`, and no value in `lib/content`, the dictionaries or the built HTML matches `/\+\d[\d\s().-]{7,}\d|\(\d{2,4}\)[\s.-]?\d{3,4}[\s.-]?\d{3,4}|\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b|\b\d{10,}\b|\btel:/i` (international, parenthesised, Colombian mobile `3xx xxx xxxx`, US-style, long digit runs, `tel:`). Verified in Podman `node:24.22.3-bookworm-slim` against every en and es value of copy.json: zero hits; it flags `+57 300 123 4567`, `(602) 555-1234`, `300 123 4567`, `3001234567`, `tel:+573001234567`.
6. Email only in the data module, by scope. (a) Source trees `lib/`, `app/` and `components/` (and `e2e/`), excluding `docs/contracts/`: the literal `aljyque95@gmail.com` occurs in exactly one source file, `lib/content/index.ts`, and never in `lib/i18n/*`, `app/**`, e2e fixtures or the JSON-LD; tests import `content.contact.email` instead of retyping it. (b) `public/` files: the email appears only inside `mailto:` hrefs and no phone pattern of test 5 matches. The legacy root page is replaced by the language-switch root page defined in `seo-structured-data@1.2.0` section 3.1 (E1); after it, `public/` carries no email at all and this clause tightens to zero occurrences. (c) Built HTML (`out/**/*.html`): the email appears only in visible text and `href` attributes of the contact link. The Next flight/RSC payload (inline `<script>` in the built HTML and `out/**/*.txt`) repeats the `mailto` prop and is tolerated. No `application/ld+json` block and no `<meta>` element carries the email or any phone; the phone check of test 5 has no tolerated location.
7. Rich text: for the rich-text values only (`about.body` and `timeline.<id>.a<k>`) the parser contract holds: every `[[` has a matching `]]`, none nested, none empty, pill counts equal across locales, `parseRich` throws `RichTextError` on each invalid case and no node contains `[[` or `]]` after parsing; and no rich-text value contains `<` or `>`. Other values may contain `<` (for example `timeline.2.st3` = "2M+ pushes < 5 min") and are rendered only as text nodes. `dangerouslySetInnerHTML` appears in no file except `components/json-ld.tsx` and `app/[lang]/layout.tsx` (the latter only for `schemeInitScript`, with no interpolation except the constant storage key).
8. Links: project 1 url is `https://profile.acorrea-b.com/`; `contact.links` is the 3-tuple linkedin, github, himalayas with the three URLs above, all `https:`; when `cv` is not null, `cv.href` matches `/^\/[\w\-./]+\.pdf$/` and the file exists under `public/`; `cv === null` implies no CV anchor in the built HTML.
9. Terms: every `{ term }` chip resolves to a non-empty `stack.terms.<term>` in both locales and the Spanish value differs from the English one except for `aiHarnessEngineering` and `webhooks`.
10. Footer: `footer.copy` contains `{year}` exactly once in both locales; the built HTML shows the build year and no hard-coded `2026` in the source.
11. Projects: the built page shows two project cards plus the "More soon" card.
