// Minimal static file server for the exported site in out/, so the e2e suite
// exercises the same files GitHub Pages serves (directory index, 404 fallback).
// Path containment lives in lib/serve/resolve-static.mjs (unit tested).
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

import { resolveStatic } from '../lib/serve/resolve-static.mjs';

const root = join(import.meta.dirname, '..', 'out');
const port = Number(process.env.PORT ?? 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.xml': 'application/xml',
  '.woff2': 'font/woff2',
};

createServer((req, res) => {
  // The raw request target is resolved as sent: URL parsing would silently
  // fold `..` away and hide the attempt instead of refusing it.
  const result = resolveStatic(root, req.url ?? '/');
  if (result.status === 403) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  const served = result.status === 200 ? result.file : join(root, '404.html');
  res.writeHead(result.status, {
    'content-type': types[extname(served)] ?? 'application/octet-stream',
  });
  createReadStream(served).pipe(res);
}).listen(port, '127.0.0.1');
