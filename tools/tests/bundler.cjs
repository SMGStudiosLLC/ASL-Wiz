// Bundlers rewrite modern CSS for older browsers. This proves Sill looks the same afterwards: it runs sill.css
// through Lightning CSS (what Next and Vite use), opens every example screen with both files, and compares each element.
//   npm i --no-save lightningcss playwright && node tools/site.mjs && node tools/tests/bundler.cjs
const fs = require('fs'), path = require('path'), http = require('http');
const { transform, browserslistToTargets } = require('lightningcss'), { chromium } = require('playwright');
const root = path.join(__dirname, '../../dist/site'), v = n => n << 16;
const { code } = transform({ filename: 'sill.css', code: fs.readFileSync(path.join(root, 'css/sill.css')), minify: true, targets: { chrome: v(111), edge: v(111), firefox: v(114), safari: v(16) | (4 << 8), ios_saf: v(16) | (4 << 8) } });
const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
let processed = false;
const server = http.createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (processed && p === '/css/sill.css') { r.setHeader('content-type', 'text/css'); return r.end(code); } const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', type[path.extname(f)] ?? 'text/plain'); r.end(fs.readFileSync(f)); });
const read = () => [...document.querySelectorAll('body, body *')].filter(e => !e.closest('script, style')).map(e => { const c = getComputedStyle(e), rgb = x => { const k = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); k.fillStyle = x; k.fillRect(0, 0, 1, 1); return [...k.getImageData(0, 0, 1, 1).data].join(); }; return { who: e.tagName.toLowerCase() + '.' + (e.getAttribute('class') ?? '') + ' "' + (e.textContent ?? '').trim().slice(0, 20) + '"', color: rgb(c.color), back: rgb(c.backgroundColor), size: Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height), corner: c.borderRadius }; });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}/screens/`, b = await chromium.launch(); let bad = 0, n = 0;
  for (const s of fs.readdirSync(path.join(root, 'screens')).filter(f => f.endsWith('.html'))) for (const look of ['dark', 'light']) {
    const got = []; for (processed of [false, true]) { const p = await b.newPage({ viewport: { width: 393, height: 852 }, colorScheme: look, reducedMotion: 'reduce' }); await p.goto(base + s); await p.waitForTimeout(350); got.push(await p.evaluate(read)); await p.close(); }
    const near = (a, c) => { const x = a.split(',').map(Number), y = c.split(',').map(Number); return x.every((k, i) => Math.abs(k - y[i]) <= 3); };
    got[0].forEach((a, i) => { const c = got[1][i]; n++; if (!c) return; const d = []; if (!near(a.color, c.color)) d.push(`text ${a.color} -> ${c.color}`); if (!near(a.back, c.back)) d.push(`back ${a.back} -> ${c.back}`); if (a.corner !== c.corner) d.push(`corner ${a.corner} -> ${c.corner}`); if (d.length) { if (bad++ < 14) console.log(`${s} ${look}  ${a.who}\n   ${d.join('; ')}`); } });
  }
  await b.close(); server.close(); console.log(`${n} elements compared, ${bad} differ`); process.exit(bad ? 1 : 0);
})();
