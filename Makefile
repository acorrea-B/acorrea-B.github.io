# Local development runs only inside pinned toolchain containers (see
# containers.mk): the host needs podman and make, nothing else. Every target
# mirrors the matching step of .github/workflows/ci.yml.
#
# node_modules lives in the project directory, installed inside the container
# with --userns=keep-id so the files stay the operator's. Caches live in a
# named Podman volume.
DEV_IMAGE    := docker.io/library/node:24.22.3-bookworm-slim
CACHE_VOLUME := devk-npm-cache
CACHE_ENV    := -e npm_config_cache=/cache/npm

# The Playwright image tag must equal the @playwright/test version pinned in
# package-lock.json (checked by `make e2e`).
E2E_IMAGE    := mcr.microsoft.com/playwright:v1.66.0-noble

include containers.mk

.PHONY: install fmt fmt-write lint typecheck test build e2e check audit

## install: install exactly the versions package-lock.json pins (CI: npm ci)
install:
	$(RUN) npm ci --no-fund --no-audit

node_modules: package-lock.json
	$(RUN) npm ci --no-fund --no-audit
	@touch node_modules

## fmt: check formatting (CI: npm run format:check); fmt-write rewrites files
fmt: node_modules
	$(RUN) npm run format:check

fmt-write: node_modules
	$(RUN) npm run format

## lint: eslint with zero warnings (CI: npm run lint)
lint: node_modules
	$(RUN) npm run lint

## typecheck: tsc --noEmit (CI: npm run typecheck)
typecheck: node_modules
	$(RUN) npm run typecheck

## test: vitest with the coverage gate (CI: npm run test:coverage)
test: node_modules
	$(RUN) npm run test:coverage

## build: the static export into out/ (CI: npm run build)
build: node_modules
	$(RUN) npm run build

## e2e: Playwright against the static export, in its pinned browser image (CI: npm run e2e)
e2e: build
	@want=$$(grep -A1 '"node_modules/@playwright/test"' package-lock.json | sed -n 's/.*"version": "\(.*\)".*/\1/p'); \
		case "$(E2E_IMAGE)" in *:v$$want-*) ;; *) echo "E2E_IMAGE does not match @playwright/test $$want" >&2; exit 1;; esac
	$(PODMAN) run --rm --userns=keep-id --ipc=host --network none \
		-v "$(CURDIR)":/src:Z -w /src -e HOME=/tmp -e CI=1 $(E2E_IMAGE) npm run e2e

## audit: known vulnerabilities in the locked dependencies (CI: npm audit)
audit: node_modules
	$(RUN) npm audit

## check: every CI gate, in CI order
check: lint typecheck fmt test build e2e audit
