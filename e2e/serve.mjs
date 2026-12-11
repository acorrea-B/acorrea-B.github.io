// Minimal static file server for the exported site in out/, so the e2e suite
// exercises the same files GitHub Pages serves (directory index, 404 fallback).
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'out');
const port = Number(process.env.PORT ?? 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

/** Resolves a request path to a file inside out/, or null when it is outside or missing. */
function resolveFile(urlPath) {
  const target = normalize(join(root, decodeURIComponent(urlPath)));
  if (!target.startsWith(root)) return null;
  const file =
    existsSync(target) && statSync(target).isDirectory() ? join(target, 'index.html') : target;
  return existsSync(file) && statSync(file).isFile() ? file : null;
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  const file = resolveFile(pathname);
  const status = file ? 200 : 404;
  const served = file ?? join(root, '404.html');
  res.writeHead(status, { 'content-type': types[extname(served)] ?? 'application/octet-stream' });
  createReadStream(served).pipe(res);
}).listen(port, '127.0.0.1');
