# acorrea-b.com

Public portfolio of Janier Alejandro Banguera Correa, published with GitHub Pages
at <https://acorrea-b.com>.

The site is a Next.js static export (`output: 'export'`) with React, TypeScript,
Tailwind CSS v4 (HSL tokens, Ink Blue hue 215), Vitest and Playwright, in English
and Spanish (`/en/` and `/es/`). Until the new design replaces it, the previous
plain HTML portfolio is served at `/` from `public/index.html`.

## Local development

Everything runs in rootless Podman containers; the host needs only `podman` and
`make`. The toolchain image is `docker.io/library/node:24.22.3-bookworm-slim`
and the browser suite runs in `mcr.microsoft.com/playwright:v1.66.0-noble`
(its tag must equal the pinned `@playwright/test` version).

```sh
make check   # lint, typecheck, format, tests with the coverage gate, build, e2e, audit
make lint typecheck fmt test build e2e audit   # the same gates one by one
make shell   # a shell in the toolchain container
```

`.github/workflows/ci.yml` runs the same commands on every push and pull request
to `main`; `deploy.yml` builds `out/` and publishes it to GitHub Pages on `main`.
The custom domain is kept by `public/CNAME`. Own assets always use root-relative
paths: never an absolute `github.io` URL.

## Development model

Developed with Claude Opus 5.5 (`claude-opus-5-5`) through Claude Code. Per-task
tokens, time and iterations are recorded in `docs/task-metrics.md`.
