// Makes every icon an app needs from one object and one light.
//   node tools/app-icon.mjs bell ember out/icons [--name "My App"] [--picture big-render.png --glow big-glow.png]
// Needs Playwright. For the sharpest result, render the object large first:
//   python tools/objects/render.py big 1200 128 bell
// iOS: open Icon Composer and add the three pictures in layers/ in order. The system adds its own shine and shadow,
// so the layers stay flat. Use icon-1024.png anywhere else.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const name = opt('name'), picture = opt('picture'), glowPic = opt('glow'), [object = 'bell', light = 'ember', out = 'icons'] = args;
const root = new URL('../', import.meta.url), b64 = (p, t) => `data:image/${t};base64,${readFileSync(p).toString('base64')}`;
const img = picture ? b64(picture, 'png') : b64(fileURLToPath(new URL(`web/objects/${object}.webp`, root)), 'webp'), glow = glowPic ? b64(glowPic, 'png') : b64(fileURLToPath(new URL(`web/objects/${object}.glow.webp`, root)), 'webp');
const L = JSON.parse(readFileSync(new URL('tokens/lights.tokens.json', root))).light[light]; if (!L) { console.error('No light called ' + light); process.exit(1); }
const c = k => L[k].$value.hex, css = readFileSync(new URL('web/css/sill.css', root), 'utf8').replace(/url\("fonts\/(\w+)\.woff2"\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(new URL(`web/css/fonts/${f}.woff2`, root)).toString('base64')})`);
mkdirSync(`${out}/layers`, { recursive: true });
const room = `background:linear-gradient(#26262e,#141418 45%,#0d0d10)`, lamp = `background:radial-gradient(ellipse 62% 26% at 50% 100%,${c('core')},${c('core')}88 40%,${c('core')}00),linear-gradient(to top,${c('bright')} 0,${c('body')} 9%,${c('shade')} 25%,${c('deep')} 42%,${c('deep')}00 68%)`;
const thing = s => `<div style="position:absolute;inset:0;display:grid;place-items:center"><div style="position:relative;width:${s}%;height:${s}%;isolation:isolate"><img src="${img}" style="width:100%;height:100%;object-fit:contain"><i style="position:absolute;inset:0;background:linear-gradient(to top,${c('core')},${c('beam')});mask:url(${glow}) center/contain no-repeat;mix-blend-mode:plus-lighter;opacity:.5"></i></div></div>`;
const flat = `<div style="position:absolute;inset:0;display:grid;place-items:center"><img src="${img}" style="width:68%;height:68%;object-fit:contain"></div>`;
const full = s => `<div style="position:absolute;inset:0;${room}"></div><div style="position:absolute;inset:0;${lamp}"></div>${thing(s)}`;
const browser = await chromium.launch(), page = await browser.newPage();
const shoot = async (file, w, h, html, clear) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<style>${css}</style><body data-appearance="dark" data-light="${light}" style="margin:0;background:none"><div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${html}</div></body>`); await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())])); await page.screenshot({ path: `${out}/${file}`, omitBackground: !!clear }); };
await shoot('icon-1024.png', 1024, 1024, full(70)); await shoot('icon-512.png', 512, 512, full(70)); await shoot('icon-192.png', 192, 192, full(70)); await shoot('apple-touch-icon.png', 180, 180, full(70));
await shoot('icon-maskable-512.png', 512, 512, full(56)); await shoot('favicon-48.png', 48, 48, `<div style="position:absolute;inset:0;border-radius:12px;overflow:hidden">${full(80)}</div>`, true);
await shoot('layers/1-room.png', 1024, 1024, `<div style="position:absolute;inset:0;${room}"></div>`); await shoot('layers/2-light.png', 1024, 1024, `<div style="position:absolute;inset:0;${lamp}"></div>`, true); await shoot('layers/3-object.png', 1024, 1024, flat, true);
if (name) await shoot('share-1200x630.png', 1200, 630, `<section class="sill-instrument" style="position:absolute;inset:0;border-radius:0;box-shadow:none;--level:.62;padding:0"><i class="sill-grain"></i><div style="display:grid;grid-template-columns:1fr 470px;align-items:center;height:630px;padding:0 20px 0 84px"><h1 style="font:600 ${name.length > 14 ? 84 : 112}px/1 'Sill Display';letter-spacing:-.04em">${name.replace(/[<&]/g, '')}</h1><div style="position:relative;height:470px">${thing(96)}</div></div></section>`);
writeFileSync(`${out}/head.html`, `<link rel="icon" href="/favicon-48.png" sizes="48x48">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/manifest.webmanifest">\n<meta name="theme-color" content="#0c0c0f">\n${name ? '<meta property="og:image" content="/share-1200x630.png">\n' : ''}`);
writeFileSync(`${out}/manifest.webmanifest`, JSON.stringify({ name: name ?? 'My app', short_name: (name ?? 'My app').slice(0, 12), display: 'standalone', start_url: '/', background_color: '#0c0c0f', theme_color: '#0c0c0f', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2) + '\n');
await browser.close(); console.log(`made ${object} in ${light} light: ${out}`);
