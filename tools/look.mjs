// Opens pages the way people meet them and reports what breaks.
//   node tools/look.mjs http://localhost:4173/ [more urls] [--shots folder]
// Checks each page in dark and light, on a phone and a laptop, with text twice as large, and right to left.
// It also measures small text that sits on a light, which other checkers skip, and pictures long pages whole.
// Needs Playwright and axe-core: npm i -D playwright axe-core. If a browser is already installed for the whole machine, npm i -D axe-core is enough.
// Give every state an address (?state=empty) and pass them all: each gets its own pictures.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
const require = createRequire(import.meta.url), here = createRequire(join(process.cwd(), 'x.js')); let browser;
// the app's own Playwright first, then the machine's; use whichever has a browser to open
const everywhere = [() => require('playwright'), () => here('playwright'), () => createRequire(join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright')];
for (const get of everywhere) { try { browser = await get().chromium.launch(); break; } catch {} }
if (!browser) { console.error('No browser to open. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
let axe; try { for (const q of [require, here]) try { axe = readFileSync(q.resolve('axe-core/axe.min.js'), 'utf8'); break; } catch {} if (!axe) throw 0; } catch { console.error('axe-core is missing. Run: npm i -D axe-core'); process.exit(2); }
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i >= 0 ? args.splice(i, 2)[1] : null; if (shots) mkdirSync(shots, { recursive: true });
const VIEWS = [['phone dark', 393, 852, 'dark', {}], ['phone light', 393, 852, 'light', {}], ['laptop dark', 1280, 800, 'dark', {}], ['large text', 393, 852, 'light', { zoom: 2 }], ['right to left', 393, 852, 'dark', { rtl: true }]];
// Text on a gradient has no single background to compare with. Hide the words, photograph what is behind them, and compare with the brightest part of it.
async function onLight(page) {
  const spots = await page.evaluate(() => { const out = []; for (const e of document.querySelectorAll('.sill-instrument *, .sill-pane[data-lit] *, .sill-pane[style*="--level"] *')) {
    const words = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!words || e.closest('button, .sill-button, .sill-status, .sill-visually-hidden, [aria-hidden="true"], script, style') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const c = getComputedStyle(e), px = parseFloat(c.fontSize), k = document.createElement('canvas').getContext('2d'); k.fillStyle = c.color; k.fillRect(0, 0, 1, 1); const [r, g, b, a] = k.getImageData(0, 0, 1, 1).data; const range = document.createRange(); range.selectNodeContents(e);
    for (const q of [...range.getClientRects()].slice(0, 6)) if (q.width > 6 && q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth) out.push({ x: q.x, y: q.y, w: q.width, h: q.height, rgb: [r, g, b], a: a / 255, big: px >= 24 || (px >= 18.6 && +c.fontWeight >= 700), text: e.textContent.trim().slice(0, 28) }); } return out; });
  if (!spots.length) return [];
  const hide = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; caret-color: transparent !important; text-shadow: none !important; transition: none !important } .sill-instrument svg, .sill-pane svg, .sill-object { visibility: hidden !important }' }); await page.waitForTimeout(60);
  const png = (await page.screenshot({ scale: 'css' })).toString('base64'); await hide.evaluate(e => e.remove());
  const found = await page.evaluate(async ({ png, spots }) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
    const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lum = p => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]), out = new Map();
    for (const s of spots) { const d = x.getImageData(Math.floor(s.x), Math.floor(s.y), Math.max(1, Math.floor(s.w)), Math.max(1, Math.floor(s.h))).data, rows = []; const w = Math.max(1, Math.floor(s.w)), h = d.length / 4 / w; for (let r = Math.floor(h * 0.2); r < h * 0.85; r += 2) for (let q = 0; q < w; q += 5) { const o = (r * w + q) * 4, b = [d[o], d[o + 1], d[o + 2]], t = s.rgb.map((v, n) => v * s.a + b[n] * (1 - s.a)), A = lum(t), B = lum(b); rows.push((Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05)); }
      rows.sort((a, b) => a - b); const worst = rows[Math.floor(rows.length * 0.1)], want = s.big ? 3 : 4.5; if (worst < want - 0.05) out.set(s.text, Math.min(worst, out.get(s.text) ?? 99)); }
    return [...out].map(([t, v]) => `hard to read on the light, ${v.toFixed(1)} to 1: "${t}"`); }, { png, spots });
  return found.slice(0, 6);
}
let bad = 0;
await Promise.all(args.map(async url => {
  const found = new Map(), add = (what, view) => found.set(what, [...(found.get(what) ?? []), view]);
  for (const [name, width, height, colorScheme, o] of VIEWS) {
    const page = await (await browser.newContext({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce', hasTouch: width < 600 })).newPage();
    page.on('pageerror', e => add('script error: ' + e.message, name));
    await page.goto(url); await page.evaluate(() => document.fonts.ready);
    if (o.zoom) await page.addStyleTag({ content: `html { font-size: ${o.zoom * 100}% !important }` });
    if (o.rtl) await page.evaluate(() => (document.documentElement.dir = 'rtl'));
    await page.waitForTimeout(500);
    for (const m of await page.evaluate(({ zoom, phone }) => {
      const out = [], vis = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }), who = e => `<${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''}> "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28)}"`;
      const wide = document.documentElement.scrollWidth - innerWidth; if (wide > 1) out.push(`page scrolls sideways by ${wide}px`);
      for (const e of document.querySelectorAll('.sill-bar a, .sill-bar button, .sill-bar textarea, .sill-toast button')) if (vis(e)) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1)) out.push(`off the edge of the screen: ${who(e)}`); }
      if (phone && !zoom) for (const e of document.querySelectorAll('a[href], button, input, select, textarea, summary')) {
        if (!vis(e) || e.closest('p') || e.disabled) continue; let r = (e.closest('label') ?? e).getBoundingClientRect(); const a = getComputedStyle(e, '::after');
        let w = r.width, h = r.height; if (a.content !== 'none' && a.position === 'absolute') { w = Math.max(w, parseFloat(a.width) || 0); h = Math.max(h, parseFloat(a.height) || 0); }
        if (w && h && (w < 43.5 || h < 43.5)) out.push(`touch target ${Math.round(w)}x${Math.round(h)}, wants 44: ${who(e)}`);
      }
      if (!zoom) for (const e of document.querySelectorAll('.sill-bar')) if ([...e.querySelectorAll('[data-kind="solid"]')].filter(vis).length > 1) out.push('two solid buttons in one bar');
      if (zoom) for (const e of document.querySelectorAll('.sill-button, .sill-chip, .sill-row, h1, h2')) if (vis(e) && !e.closest('.sill-visually-hidden') && e.clientWidth > 4 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') out.push(`text cut off: ${who(e)}`);
      return out;
    }, { zoom: o.zoom, phone: width < 600 })) add(m, name);
    if (!o.zoom && !o.rtl) { await page.evaluate(axe); const r = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], iframes: false })); for (const v of r.violations) for (const n of v.nodes.slice(0, 4)) add(`${v.id}: ${n.target.join(' ')} ${(n.any[0]?.message ?? n.failureSummary ?? '').slice(0, 150)}`, name); }
    if (!o.zoom && !o.rtl) for (const m of await onLight(page)) add(m, name);
    if (shots) { const at = `${shots}/${(new URL(url).pathname.split('/').pop().replace('.html', '') || 'index') + (new URL(url).search + new URL(url).hash).replace(/[^\w-]+/g, '-')}-${name.replaceAll(' ', '-')}`; await page.screenshot({ path: at + '.png' });
      const tall = await page.evaluate(() => document.documentElement.scrollHeight); if (tall > height * 1.12) { await page.setViewportSize({ width, height: Math.min(tall, 6000) }); await page.waitForTimeout(250); await page.screenshot({ path: at + '-whole.png' }); } }
    await page.context().close();
  }
  console.log(`\n${url}`); if (!found.size) console.log('  clean'); for (const [w, v] of found) { bad++; console.log(`  ${w}\n      in: ${v.join(', ')}`); }
}));
await browser.close(); console.log(bad ? `\n${bad} to fix` : '\nclean'); process.exit(bad ? 1 : 0);
