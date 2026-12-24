// Opens pages the way people meet them and reports what breaks.
//   node tools/look.mjs http://localhost:4173/ [more urls] [--shots folder]
// Checks each page in dark and light, on a phone and a laptop, with text twice as large, and right to left.
// Run npm install once in the sill folder first. Also needs Playwright: npm i -D playwright.
// Give every state an address (?state=empty) and pass them all: each gets its own pictures.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url); let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
let axe; try { axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { console.error('axe-core is missing. Run npm install once in the sill folder.'); process.exit(2); }
const args = process.argv.slice(2), i = args.indexOf('--shots'), shots = i >= 0 ? args.splice(i, 2)[1] : null; if (shots) mkdirSync(shots, { recursive: true });
const VIEWS = [['phone dark', 393, 852, 'dark', {}], ['phone light', 393, 852, 'light', {}], ['laptop dark', 1280, 800, 'dark', {}], ['large text', 393, 852, 'light', { zoom: 2 }], ['right to left', 393, 852, 'dark', { rtl: true }]];
let bad = 0; const browser = await chromium.launch();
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
    if (shots) await page.screenshot({ path: `${shots}/${(new URL(url).pathname.split('/').pop().replace('.html', '') || 'index') + (new URL(url).search + new URL(url).hash).replace(/[^\w-]+/g, '-')}-${name.replaceAll(' ', '-')}.png` });
    await page.context().close();
  }
  console.log(`\n${url}`); if (!found.size) console.log('  clean'); for (const [w, v] of found) { bad++; console.log(`  ${w}\n      in: ${v.join(', ')}`); }
}));
await browser.close(); console.log(bad ? `\n${bad} to fix` : '\nclean'); process.exit(bad ? 1 : 0);
