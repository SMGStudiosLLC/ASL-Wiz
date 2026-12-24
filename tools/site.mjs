// Gathers the guide into dist/site: one folder that runs from any static host.  node tools/site.mjs [--serve]
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), out = join(root, 'dist/site');
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'css'), { recursive: true });
cpSync(join(root, 'guide'), out, { recursive: true }); cpSync(join(root, 'web/css/sill.css'), join(out, 'css/sill.css')); cpSync(join(root, 'web/css/fonts'), join(out, 'css/fonts'), { recursive: true }); cpSync(join(root, 'web/js'), join(out, 'js'), { recursive: true });
if (existsSync(join(root, 'web/objects'))) cpSync(join(root, 'web/objects'), join(out, 'objects'), { recursive: true });
console.log('dist/site');
if (process.argv.includes('--serve')) {
  const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
  createServer((q, r) => { let p = join(out, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html'); if (!p.startsWith(out) || !existsSync(p)) { r.writeHead(404); return r.end('Not here'); } r.writeHead(200, { 'content-type': type[extname(p)] ?? 'application/octet-stream' }); r.end(readFileSync(p)); }).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
}
