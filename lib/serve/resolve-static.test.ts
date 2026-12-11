import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { resolveStatic } from './resolve-static.mjs';

let sandbox: string;
let root: string;

beforeAll(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'serve-guard-'));
  root = join(sandbox, 'out');
  mkdirSync(join(root, 'en'), { recursive: true });
  writeFileSync(join(root, 'en', 'index.html'), 'en');
  writeFileSync(join(root, '404.html'), 'nf');
  // Sibling of out/ sharing its prefix, and a secret outside the root.
  mkdirSync(join(sandbox, 'out-evil'));
  writeFileSync(join(sandbox, 'out-evil', 'secret.txt'), 'x');
  writeFileSync(join(sandbox, 'secret.txt'), 'x');
  symlinkSync(join(sandbox, 'secret.txt'), join(root, 'link.txt'));
});

afterAll(() => rmSync(sandbox, { recursive: true, force: true }));

describe('resolveStatic', () => {
  it('serves files and directory indexes inside the root', () => {
    expect(resolveStatic(root, '/404.html')).toEqual({ status: 200, file: join(root, '404.html') });
    expect(resolveStatic(root, '/en/?x=1#top')).toEqual({
      status: 200,
      file: join(root, 'en', 'index.html'),
    });
  });

  it('answers 404 for missing files and malformed encodings', () => {
    expect(resolveStatic(root, '/nope.html')).toEqual({ status: 404 });
    expect(resolveStatic(root, '/%E0%A4%A')).toEqual({ status: 404 });
  });

  it.each([
    ['plain dot-dot', '/../secret.txt'],
    ['nested dot-dot', '/en/../../secret.txt'],
    ['encoded dot-dot', '/%2e%2e/secret.txt'],
    ['mixed-case encoded dot-dot', '/%2E%2e/secret.txt'],
    ['encoded slash', '/..%2fsecret.txt'],
    ['sibling directory sharing the prefix', '/../out-evil/secret.txt'],
    ['backslash separator', '/..\\secret.txt'],
    ['null byte', '/en/index.html\0.png'],
    ['encoded null byte', '/en/index.html%00.png'],
    ['symlink leading outside', '/link.txt'],
  ])('refuses %s with 403', (_name, path) => {
    expect(resolveStatic(root, path)).toEqual({ status: 403 });
  });

  it('keeps absolute paths inside the root', () => {
    expect(resolveStatic(root, '//etc/passwd')).toEqual({ status: 404 });
    expect(resolveStatic(root, `/${sandbox}/secret.txt`)).toEqual({ status: 404 });
  });

  it('does not decode twice', () => {
    expect(resolveStatic(root, '/%252e%252e/secret.txt')).toEqual({ status: 404 });
  });
});
