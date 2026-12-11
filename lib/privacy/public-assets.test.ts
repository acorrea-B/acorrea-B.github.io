// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// Standing privacy rule: a phone number is never published. Everything under
// public/ is served as-is, so no file there may carry a tel: link or a
// phone-like digit sequence. The email check lives in lib/content/content.test.ts.
const PUBLIC_DIR = path.resolve(import.meta.dirname, '../../public');
const TEXT_EXTENSIONS = new Set(['.html', '.css', '.js', '.mjs', '.txt', '.xml', '.json', '.svg']);

const TEL_HREF = /\btel:/i;
// 3-3-2-2 / 3-3-4 groupings with optional separators, and +57 forms.
const GROUPED_PHONE = /\d{3}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/;
const PLUS_57 = /\+\s?57[\s.-]?\d/;
const COUNTRY_CODE_PAREN = /\(\s?57\s?\)\s?\d/;

/** Lists every file below `dir`, recursively. */
function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

const files = listFiles(PUBLIC_DIR).filter((f) => TEXT_EXTENSIONS.has(path.extname(f)));

describe('public/ never publishes a phone number', () => {
  it('scans at least the root page', () => {
    expect(files.map((f) => path.basename(f))).toContain('index.html');
  });

  it('detects synthetic phone shapes (detector sanity)', () => {
    const groups = ['123', '456', '78', '90'];
    expect(GROUPED_PHONE.test(groups.join(' '))).toBe(true);
    expect(GROUPED_PHONE.test(groups.join(''))).toBe(true);
    expect(PLUS_57.test(`+${'57'}${groups[0]}`)).toBe(true);
    expect(COUNTRY_CODE_PAREN.test(`(${'57'}) ${groups[0]}`)).toBe(true);
    expect(TEL_HREF.test(`href="tel:${groups[0]}"`)).toBe(true);
  });

  it.each(files.map((f) => [path.relative(PUBLIC_DIR, f), f]))('%s has no phone', (_rel, file) => {
    const text = readFileSync(file as string, 'utf8');
    expect(text).not.toMatch(TEL_HREF);
    expect(text).not.toMatch(GROUPED_PHONE);
    expect(text).not.toMatch(PLUS_57);
    expect(text).not.toMatch(COUNTRY_CODE_PAREN);
  });
});
