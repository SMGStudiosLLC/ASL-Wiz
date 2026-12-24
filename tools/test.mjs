// Runs everything that can be checked without a Mac, side by side, in about half a minute.  npm test
// Needs Playwright with a browser. The iPhone half is built and tested by .github/workflows/ios.yml.
import { spawn, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const root = fileURLToPath(new URL('../', import.meta.url)), temp = mkdtempSync(join(tmpdir(), 'sill-')), node = process.execPath;
const env = { ...process.env, NODE_PATH: [join(root, 'node_modules'), execSync('npm root -g').toString().trim()].join(':') };
const run = (name, ...args) => new Promise(done => { let out = ''; const p = spawn(node, args, { cwd: root, env }); p.stdout.on('data', d => (out += d)); p.stderr.on('data', d => (out += d)); p.on('close', code => { console.log(`${code ? 'FAIL' : 'ok  '} ${name}`); if (code) console.log(out.trim().split('\n').slice(-14).map(l => '       ' + l).join('\n')); done(!code); }); });
execSync(`"${node}" tools/build.mjs && "${node}" tools/site.mjs && npm run build -w web/react`, { cwd: root, stdio: 'pipe' });

const site = join(root, 'dist/site'), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const app = join(temp, 'react'); mkdirSync(app); await build({ entryPoints: [join(root, 'tools/tests/react-app.tsx')], bundle: true, outfile: join(app, 'app.js'), jsx: 'automatic', alias: { 'sill-ui': join(root, 'web/react/dist/index.js') }, define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'error', nodePaths: [join(root, 'node_modules')] });
cpSync(join(root, 'web/react/dist/sill.css'), join(app, 'sill.css')); cpSync(join(root, 'web/css/fonts'), join(app, 'fonts'), { recursive: true }); cpSync(join(root, 'web/objects'), join(app, 'objects'), { recursive: true });
writeFileSync(join(app, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>React test</title><link rel="icon" href="data:,"><link rel="stylesheet" href="sill.css"><body data-light="ember"><div id="root"></div><script src="app.js"></script></body></html>');
const serve = dir => new Promise(ok => { const s = createServer((q, r) => { const f = join(dir, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html')); if (!f.startsWith(dir) || !existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', type[extname(f)] ?? 'text/plain'); r.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => ok([s, `http://127.0.0.1:${s.address().port}/`])); });
const [a, A] = await serve(site), [b, B] = await serve(app), screens = readdirSync(join(site, 'screens')).filter(f => f.endsWith('.html')).map(f => A + 'screens/' + f), half = Math.ceil(screens.length / 2);

const added = async kind => { const dir = join(temp, 'new-' + kind); return (await run(`a new ${kind} app`, 'tools/add.mjs', dir, '--' + kind, '--name', 'Test App')) && run(`its ${kind} code`, 'tools/check.mjs', dir); };
const first = [run('the system: contrast, characters, names', 'tools/check.mjs'), run('the example screens: code', 'tools/check.mjs', 'guide/screens'), added('web'), added('react'), added('ios')];
const results = [...(await Promise.all(first)), ...(await Promise.all([run('the guide, looked at', 'tools/look.mjs', A + 'index.html'), run('example screens, looked at', 'tools/look.mjs', ...screens.slice(0, half)), run('more screens, looked at', 'tools/look.mjs', ...screens.slice(half))])), ...(await Promise.all([run('React pieces, used', 'tools/tests/react-drive.cjs', B + 'index.html'), run('after a bundler', 'tools/tests/bundler.cjs')]))];
a.close(); b.close(); if (temp.startsWith(tmpdir()) && temp.includes('sill-')) rmSync(temp, { recursive: true });
const bad = results.filter(x => !x).length; console.log(bad ? `\n${bad} failed` : '\neverything passed'); process.exit(bad ? 1 : 0);
