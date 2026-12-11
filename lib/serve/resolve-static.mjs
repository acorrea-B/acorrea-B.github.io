import { existsSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

/**
 * Outcome of resolving a request path against the export directory.
 * @typedef {{ status: 200, file: string } | { status: 403 | 404 }} Resolution
 */

/**
 * Whether `target` is `root` itself or lives inside it.
 * @param {string} root Absolute, real path of the served directory.
 * @param {string} target Absolute path to test.
 */
function isInside(root, target) {
  const rel = relative(root, target);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

/**
 * Maps a raw request path (as sent on the wire, no URL normalization applied)
 * to a file inside `root`. Anything that tries to leave `root` is refused with
 * 403: `..` segments (plain or percent-encoded), backslashes, null bytes and
 * symlinks pointing outside. A leading `/` or `//` is just the site root, so an
 * "absolute" path such as `/etc/passwd` only ever looks inside `root`.
 * Missing files and undecodable paths resolve to 404; directories serve their
 * index.html, as GitHub Pages does.
 *
 * @param {string} root Absolute path of the directory to serve (out/).
 * @param {string} rawPath Request target, optionally with a query or fragment.
 * @returns {Resolution}
 */
export function resolveStatic(root, rawPath) {
  const pathOnly = rawPath.split(/[?#]/, 1)[0];
  if (pathOnly.includes('\0')) return { status: 403 };

  /** @type {string} */
  let decoded;
  try {
    // Decoded exactly once: `%252e%252e` stays the literal text `%2e%2e`.
    decoded = decodeURIComponent(pathOnly);
  } catch {
    return { status: 404 };
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return { status: 403 };
  if (decoded.split('/').includes('..')) return { status: 403 };

  const base = resolve(root);
  const target = resolve(base, `.${sep}${decoded.replace(/^\/+/, '')}`);
  if (!isInside(base, target)) return { status: 403 };
  if (!existsSync(target)) return { status: 404 };

  const file = statSync(target).isDirectory() ? join(target, 'index.html') : target;
  if (!existsSync(file) || !statSync(file).isFile()) return { status: 404 };

  // A symlink inside the export must not lead out of it either.
  if (!isInside(realpathSync(base), realpathSync(file))) return { status: 403 };
  return { status: 200, file };
}
