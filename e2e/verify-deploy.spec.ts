import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';

const script = join(process.cwd(), 'scripts', 'verify-deploy.sh');

type Routes = Record<string, { type: string; body: string }>;

const clean = (): Routes => ({
  '/': { type: 'text/html', body: '<h1>Language</h1>' },
  '/en/': { type: 'text/html', body: '<main>Hello</main><script>var id=3001234567</script>' },
  '/es/': { type: 'text/html', body: '<main>Hola</main>' },
  '/sitemap.xml': { type: 'application/xml', body: '<urlset/>' },
  '/robots.txt': { type: 'text/plain', body: 'User-agent: *' },
  '/en/og.png': { type: 'image/png', body: 'png' },
  '/es/og.png': { type: 'image/png', body: 'png' },
});

/** Serves `routes` and runs the verifier against it; the real site is never contacted. */
async function verify(routes: Routes) {
  const server = createServer((req, res) => {
    const route = routes[req.url ?? ''];
    res.writeHead(route ? 200 : 404, { 'content-type': route?.type ?? 'text/plain' });
    res.end(route?.body ?? 'missing');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    // spawnSync would block the event loop that serves the requests.
    return await new Promise<{ status: number | null; output: string }>((resolve) => {
      const child = spawn('bash', [script], {
        env: {
          ...process.env,
          BASE_URL: `http://127.0.0.1:${port}`,
          ATTEMPTS: '2',
          SLEEP_BASE: '0',
        },
      });
      let output = '';
      child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
      child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()));
      child.on('close', (status) => resolve({ status, output }));
    });
  } finally {
    server.close();
  }
}

test.describe('post-deploy verifier (scripts/verify-deploy.sh)', () => {
  test('is valid bash', () => {
    expect(spawnSync('bash', ['-n', script]).status).toBe(0);
  });

  test('passes on a clean site', async () => {
    const result = await verify(clean());
    expect(result.output).toContain('Deployment verified');
    expect(result.status).toBe(0);
  });

  test('fails when a page is missing', async () => {
    const routes = clean();
    delete routes['/es/'];
    expect((await verify(routes)).status).not.toBe(0);
  });

  test('fails when a social image is not served as image/png', async () => {
    const routes = clean();
    routes['/en/og.png'] = { type: 'application/octet-stream', body: 'png' };
    const result = await verify(routes);
    expect(result.status).not.toBe(0);
    expect(result.output).toContain('/en/og.png');
  });

  test('fails when a page has a tel: link or a phone-like value', async () => {
    for (const body of ['<a href="tel:3001234567">call</a>', '<p>+57 300 123 4567</p>']) {
      const routes = clean();
      routes['/es/'] = { type: 'text/html', body };
      expect((await verify(routes)).status, body).not.toBe(0);
    }
  });

  test('fails when the root page carries an email address', async () => {
    const routes = clean();
    routes['/'] = { type: 'text/html', body: '<p>someone@example.org</p>' };
    expect((await verify(routes)).status).not.toBe(0);
  });
});
