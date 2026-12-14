// Server statico minimo per provare l'app in locale: node tools/serve.mjs [porta]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const tipi = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/markdown; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = normalize(join(root, p));
  if (!f.startsWith(normalize(root))) { r.writeHead(403).end(); return; }
  try { r.writeHead(200, { 'Content-Type': tipi[extname(f)] || 'application/octet-stream' }).end(await readFile(f)); }
  catch { r.writeHead(404).end('non trovato'); }
}).listen(Number(process.argv[2]) || 8765, '127.0.0.1', () => console.log('http://127.0.0.1:' + (process.argv[2] || 8765)));
