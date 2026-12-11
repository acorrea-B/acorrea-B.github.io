# acorrea-b.com

Public portfolio of Janier Alejandro Banguera Correa, published with GitHub Pages
at <https://acorrea-b.com>. It is a one-page site for recruiters, in English and
Spanish, with no login and no backend.

## What the site is

- `/en/` and `/es/`: one static page per language with the hero, an interactive
  experience timeline, projects, stack, education, about and contact sections.
- `/`: a small language switch that sends Spanish browsers to `/es/` and everyone
  else to `/en/`; without JavaScript it refreshes to `/en/` and shows both links.
- Content renders without JavaScript; motion respects `prefers-reduced-motion`;
  the light and dark schemes follow the OS and can be switched on the page.
- SEO: per-locale title, description, canonical, hreflang, Open Graph and Twitter
  tags, a JSON-LD `Person` + `WebSite` graph, `sitemap.xml`, `robots.txt` and a
  generated 1200x630 social image per language.

## Stack

Next.js 16 static export (`output: 'export'`, `trailingSlash: true`), React,
TypeScript, Tailwind CSS v4 (tokens in `@theme` in `app/globals.css`, HSL palette,
Ink Blue hue 215), Lucide icons through `components/icon.tsx`, Vitest (jsdom, with
a coverage gate) and Playwright.

## Layout

| path           | holds                                                                             |
| -------------- | --------------------------------------------------------------------------------- |
| `app/`         | `[lang]/` layout and page, `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, CSS  |
| `components/`  | the sections, the header and footer, `json-ld.tsx`, with their unit tests         |
| `lib/i18n/`    | `en.json` and `es.json`: every visible string, plus the `meta` SEO texts          |
| `lib/content/` | language-independent facts (the only place the contact email lives)               |
| `lib/seo.ts`   | per-locale metadata and the JSON-LD graph                                         |
| `e2e/`         | Playwright specs run against the static export served from `out/`                 |
| `docs/`        | `contracts/` (content and SEO contracts), `design/` (approved spec), task metrics |
| `public/`      | `CNAME` and the root language-switch page                                         |

Content comes only from the approved copy (`docs/design/copy.json`, profile
v1.10.0). A phone number is never published, the email appears only in
`lib/content/index.ts`, and the contracts in `docs/contracts/` are enforced by tests.

## Local development

Everything runs in rootless Podman containers; the host needs only `podman` and
`make`. The toolchain image is `docker.io/library/node:24.22.3-bookworm-slim`
and the browser suite runs in `mcr.microsoft.com/playwright:v1.66.0-noble`
(its tag must equal the pinned `@playwright/test` version).

| target                        | does                                                     |
| ----------------------------- | -------------------------------------------------------- |
| `make node_modules`           | installs the locked dependencies (`npm ci`)              |
| `make lint`                   | eslint, zero warnings                                    |
| `make typecheck`              | `tsc --noEmit`                                           |
| `make fmt` / `make fmt-write` | checks / rewrites formatting with Prettier               |
| `make test`                   | Vitest with the coverage gate                            |
| `make build`                  | the static export into `out/`                            |
| `make e2e`                    | builds, then runs Playwright against `out/` (no network) |
| `make audit`                  | `npm audit` on the locked dependencies                   |
| `make check`                  | every gate above, in CI order                            |
| `make shell`                  | a shell in the toolchain container                       |

## Deploy

`.github/workflows/ci.yml` runs the same gates on every push and pull request to
`main`; `deploy.yml` builds `out/` and publishes it to GitHub Pages on `main`. The
custom domain is kept by `public/CNAME`. The export serves from the domain root,
so own assets always use root-relative paths: never an absolute `github.io` URL.

## Development model

Developed with Claude Opus 5.5 (`claude-opus-5-5`) through Claude Code. Per-task
tokens, time and iterations are recorded in `docs/task-metrics.md`.
