#!/usr/bin/env bash
# Post-deploy smoke check of the published site. Pages needs a moment to propagate, so every
# request is retried with exponential backoff. Exits non-zero on the first failing check.
#
#   BASE_URL   site origin to check (default https://acorrea-b.com)
#   ATTEMPTS   tries per path (default 8)
#   SLEEP_BASE first wait in seconds, doubled each try and capped at 60 (default 5)
set -euo pipefail

BASE_URL="${BASE_URL:-https://acorrea-b.com}"
ATTEMPTS="${ATTEMPTS:-8}"
SLEEP_BASE="${SLEEP_BASE:-5}"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

# Fetches $1 into $work/body and $work/headers until it answers 200 (and, when $2 is given,
# the content type starts with it). Prints nothing on success.
fetch() {
  local path="$1" want_type="${2:-}" delay="$SLEEP_BASE" attempt code
  for ((attempt = 1; attempt <= ATTEMPTS; attempt++)); do
    code="$(curl -sS --max-time 30 -o "$work/body" -D "$work/headers" -w '%{http_code}' "$BASE_URL$path" 2>/dev/null || echo 000)"
    if [[ "$code" == "200" ]]; then
      if [[ -z "$want_type" ]] || grep -qi "^content-type: *$want_type" "$work/headers"; then
        return 0
      fi
    fi
    echo "retry $attempt/$ATTEMPTS: $path answered $code${want_type:+ (want $want_type)}" >&2
    if ((attempt < ATTEMPTS)); then
      sleep "$delay"
      delay=$((delay * 2 > 60 ? 60 : delay * 2))
    fi
  done
  fail "$path did not answer 200${want_type:+ as $want_type}"
}

# Phone shapes without the bare digit run, which hashes in scripts would trip.
phone_pattern='tel:|\+[0-9][0-9 ().-]{7,}[0-9]|\([0-9]{2,4}\)[ .-]?[0-9]{3,4}[ .-]?[0-9]{3,4}|\b[0-9]{3}[ .-][0-9]{3}[ .-][0-9]{4}\b|\b[0-9]{3}[ .-][0-9]{3}[ .-][0-9]{2}[ .-][0-9]{2}\b'
email_pattern='[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}'

for path in / /en/ /es/; do
  fetch "$path"
  # Scripts carry hashes and the framework payload, so only the markup is scanned.
  markup="$(perl -0pe 's/<script.*?<\/script>//gs' "$work/body")"
  if grep -Eiq "$phone_pattern" <<<"$markup"; then
    fail "$path contains a tel: link or a phone-like value"
  fi
  if [[ "$path" == "/" ]] && grep -Eq "$email_pattern" <<<"$markup"; then
    fail "/ contains an email address"
  fi
  echo "ok $path"
done

for path in /sitemap.xml /robots.txt; do
  fetch "$path"
  echo "ok $path"
done

for path in /en/og.png /es/og.png; do
  fetch "$path" "image/png"
  echo "ok $path (image/png)"
done

echo "Deployment verified at $BASE_URL"
