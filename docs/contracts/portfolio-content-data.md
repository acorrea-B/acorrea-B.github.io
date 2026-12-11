# portfolio-content-data@1.0.0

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
export interface Project {
  readonly id: 1 | 2; // dictionary path projects.<id>
  readonly tech: readonly string[];
  readonly url: string | null; // null = no public link (renders projects.nolink)
}
export interface StackGroup {
  readonly id: 'g1' | 'g2' | 'g3' | 'g4' | 'g5';
  readonly items: readonly string[];
}
export interface ContactLink {
  readonly kind: 'linkedin' | 'github' | 'himalayas';
  readonly url: string;
}
export interface Content {
  readonly timeline: readonly [TimelineEntry, TimelineEntry, TimelineEntry, TimelineEntry];
  readonly projects: readonly [Project, Project]; // the "More soon" card has no data (projects.soon.*)
  readonly stack: readonly [StackGroup, StackGroup, StackGroup, StackGroup, StackGroup];
  readonly contact: { readonly email: string; readonly links: readonly ContactLink[] };
  readonly cv: { readonly href: string } | null; // null until the operator supplies the PDF
}
```

There is no `phone`, `tel`, `mobile` or `whatsapp` field, here or in any dictionary.

## 2. Values (v1.0.0)

| field         | value                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| timeline 1    | tone `accent`, achievements 7, stats 1; tech Python, Django, AWS KMS, Secrets Manager, S3, Kubernetes (EKS), Docker, PCI DSS                                                           |
| timeline 2    | tone `evidence`, achievements 8, stats 3; tech Python, AWS CDK, ECS, Lambda, API Gateway, S3, SQS, EventBridge, Terraform, PostgreSQL, MongoDB, Protobuf, Adyen                        |
| timeline 3    | tone `review`, achievements 5, stats 1; tech Python, Ruby, PostgreSQL, Oracle, Pytest, RSpec, Jenkins, GitHub Actions, Mercado Pago                                                    |
| timeline 4    | tone `success`, achievements 5, stats 1; tech Python, Django, FastAPI, Flask, Java, Vue.js, AWS Lambda, API Gateway, DynamoDB, EC2, QLDB, Cognito, Rekognition, S3, SAM, REST, GraphQL |
| project 1     | url `https://profile.acorrea-b.com/`; tech Rust (Axum), Ollama, Supabase, Next.js, Scaleway Functions, Cloudflare, GitHub Actions                                                      |
| project 2     | url `null`; tech Go, Multi-agent, Claude Code, Codex, Gemini                                                                                                                           |
| stack g1      | Python, Django, FastAPI, Flask, REST, GraphQL                                                                                                                                          |
| stack g2      | AWS Lambda, API Gateway, S3, DynamoDB, SQS, EventBridge, KMS, AWS SAM, CDK, Terraform, PostgreSQL, MongoDB, Docker, Kubernetes (EKS)                                                   |
| stack g3      | Pytest, GitHub Actions, Jenkins, Idempotency, Webhooks, Reconciliation, PCI DSS                                                                                                        |
| stack g4      | AI harness engineering, LLM agents, LLM evals                                                                                                                                          |
| stack g5      | Go, Rust, TypeScript                                                                                                                                                                   |
| contact.email | `aljyque95@gmail.com` (the only place it may appear in source)                                                                                                                         |
| contact.links | linkedin `https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/`; github `https://github.com/acorrea-B`; himalayas `https://himalayas.app/@alejandrobcorrea`          |
| cv            | `null`                                                                                                                                                                                 |

External links open with `target="_blank" rel="noopener noreferrer"` and an sr-only "(opens in a new tab)"
(`projects.newtab`). The email renders as a `mailto:` link with the address as visible text, built from
`contact.email`. When `cv` is `null` the CV button is not rendered (no dead link); `contact.cv` stays in both
dictionaries.

## 3. Dictionary namespaces (nested; both locales carry every key; values from copy.json, flat key to nested path)

| namespace                                        | keys (copy.json source key)                                                                                                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero`                                           | `name` = "Janier Alejandro Banguera Correa", `role`, `location`, `available` ("Open to remote roles" / "Disponible para roles remotos"), `lead`, `stat.1..3.{v,l}` (7+ years; 10M+ users; -99%) |
| `timeline`                                       | `title`, `expand`, `collapse`; per entry 1..4: `role`, `co`, `when`, `dur`, `s` (summary), `a1..aN`, `st1..stM` (N, M from the data module)                                                     |
| `projects`                                       | `eyebrow`/`title`/`lead` (pp._), `selected.{eyebrow,title,all}` (sel._), `1..2.{t,when,b,status}`, `nolink`, `visit`, `newtab`, `soon.{t,b}`                                                    |
| `experience`                                     | `eyebrow`, `title`, `1..3.{t,b}` (exp.*)                                                                                                                                                        |
| `stack`                                          | `eyebrow`, `title`, `g1..g5`, `languages.{t,b}` (lang.t, lang.b: Spanish native, English B1)                                                                                                    |
| `education`                                      | `eyebrow`, `title`, `1..2.{t,s,when}` (edu.*)                                                                                                                                                   |
| `about`                                          | `eyebrow`, `title`, `body` (rich text, section 4)                                                                                                                                               |
| `contact`                                        | `eyebrow`, `title`, `lead`, `email`, `cv`, `linkedin`, `github`, `himalayas`, `website`                                                                                                         |
| `nav`, `scheme`, `lang`, `cta`, `footer`, `meta` | chrome strings from copy.json (nav._, scheme._, lang.label, cta._, footer._); `meta` is owned by seo-structured-data                                                                            |

Resolved conflicts and gaps:

- copy.json has `contact.email` = "Email — pending". The operator supplied the address, so the label values are "Email"
  (en) and "Correo" (es).
- `contact.website` has no URL in any source: the key exists for parity but nothing renders it until a URL is supplied
  (additive minor bump).
- Prototype-only keys (`bar.*`, `motion.*`, `screen.*`, `ph.note`, and `brand.name`, a duplicate of `hero.name`) are not
  part of the product and must not be copied.

## 4. Rich text: `[[pill]]` markers

Values of `about.body` and `timeline.<id>.a<k>` may contain `[[text]]`. A pure function
`parseRich(value: string): readonly ({ kind: 'text'; text: string } | { kind: 'pill'; text: string })[]` splits on
`\[\[(.+?)\]\]`; the renderer maps `pill` to a React element (a styled `<mark>` or `<span>`) and `text` to a text node.
Never `dangerouslySetInnerHTML`, never HTML in a dictionary value. Unbalanced markers are an error the conformance test
rejects; markers are never nested. The same key in `en` and `es` has the same number of pills.

## 5. Conformance tests (the implementer adds them; they run in the project's Podman `make test`)

1. Parity: `keyPaths(en)` equals `keyPaths(es)` (existing helper in `lib/i18n`); no empty string values.
2. Counts: per timeline entry the dictionary has exactly `achievements` keys `a1..aN` and `stats` keys `st1..stM`, in both locales; `hero.stat` has 3; `projects.1..2`, `education.1..2`, `stack.g1..g5` exist; `timeline` has 4 entries, `stack` 5 groups.
3. Tone: every `tone` is one of the four tokens; the entries use accent, evidence, review, success in that order.
4. No "Alex": `/\bAlex\b/i` matches nothing in the dictionaries, `lib/content` or the built HTML; `hero.name` equals "Janier Alejandro Banguera Correa" in both locales.
5. No phone: no data or dictionary key named `phone|tel|telephone|mobile|whatsapp`, and no value matches `/\+\d[\d\s().-]{7,}\d|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b|\b\d{10,}\b|\btel:/i` (checked on the corpus: it does not flag "2017–2020", "10M+ users", "UTC-5").
6. Email only in the data module: `aljyque95@gmail.com` occurs in exactly one source file (`lib/content/*`), never in `lib/i18n/*`, `app/**`, e2e fixtures or the JSON-LD (the built HTML carries it only through the contact link).
7. Rich text: every `[[` has a matching `]]`, none nested, pill counts equal across locales, no `<` or `>` in any dictionary value; the renderer does not contain `dangerouslySetInnerHTML`.
8. Links: project 1 url is `https://profile.acorrea-b.com/`; contact links are exactly the three above, all `https:`; `cv === null` implies no CV anchor in the built HTML.
9. Projects: the built page shows two project cards plus the "More soon" card.
