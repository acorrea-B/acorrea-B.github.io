import { get } from 'node:http';

import { expect, test } from '@playwright/test';

/**
 * Sends a request target exactly as written. Browsers and fetch fold `..`
 * before sending, so only a raw socket-level request can reach the guard.
 */
function rawGet(path: string): Promise<number> {
  return new Promise((resolve, reject) => {
    get({ host: '127.0.0.1', port: 4173, path }, (res) => {
      res.resume();
      resolve(res.statusCode ?? 0);
    }).on('error', reject);
  });
}

test.describe('static server path guard', () => {
  for (const path of [
    '/../package.json',
    '/%2e%2e/package.json',
    '/%2E%2E%2fpackage.json',
    '/en/../../package.json',
    '/..\\package.json',
    '/en/index.html%00.png',
  ]) {
    test(`refuses traversal ${JSON.stringify(path)} with 403`, async () => {
      expect(await rawGet(path)).toBe(403);
    });
  }

  test('keeps absolute paths inside out/ (404, never the host file)', async () => {
    expect(await rawGet('//etc/passwd')).toBe(404);
  });

  test('still serves the site', async () => {
    expect(await rawGet('/en/')).toBe(200);
  });
});
