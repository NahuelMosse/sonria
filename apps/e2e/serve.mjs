// Serves the repo under /sonria/, the way a project page is published, and at the root as well.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

function fileOf(url) {
  const path = decodeURIComponent(new URL(url, 'http://localhost').pathname).replace(/^\/sonria(?=\/)/, '');
  const file = join(root, path);
  if (file !== root + sep && !file.startsWith(root + sep)) return null;
  if (file.slice(root.length).split(sep).some((part) => part.startsWith('.'))) return null;
  if (!existsSync(file)) return null;
  return statSync(file).isDirectory() ? join(file, 'index.html') : file;
}

const server = createServer((request, response) => {
  const file = fileOf(request.url);
  if (!file || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});

server.listen(Number(process.env.PORT) || 0, '127.0.0.1', () => {
  console.log(`Ready in http://127.0.0.1:${server.address().port}/sonria/`);
});
