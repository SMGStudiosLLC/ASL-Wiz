// The gate.
//   node tools/check.mjs            checks Sill itself: contrast, stale builds, character rules
//   node tools/check.mjs my-app     checks code built with Sill: raw values, unlabeled controls, common drift
// Errors fail the run. Warnings are for a person to judge. Silence one line with: sill-ok (and say why)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrast, over } from './color.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), target = process.argv[2];
let errors = 0, warnings = 0;
const say = (kind, where, what, fix) => { kind === 'error' ? errors++ : warnings++; console.log(`${kind === 'error' ? 'ERROR' : 'warn '} ${where}\n      ${what}${fix ? `\n      Fix: ${fix}` : ''}`); };
const walk = (d, out = []) => { for (const f of readdirSync(d)) { if (/^(node_modules|dist|build|\.git|\.build|DerivedData|Generated|vendor|__pycache__)$/.test(f)) continue; const p = join(d, f); if (!statSync(p).isDirectory()) out.push(p); else if (!target || !(f === '.claude' || existsSync(join(p, 'sill.css')) || existsSync(join(p, 'Sources/Sill')))) walk(p, out); } return out; };

if (!target) {
  const J = p => JSON.parse(readFileSync(join(root, p))), L = J('tokens/lights.tokens.json').light, C = { dark: J('tokens/dark.tokens.json').color, light: J('tokens/light.tokens.json').color };
  const names = Object.keys(L).filter(k => k[0] !== '$'); let pairs = 0, worst = 99;
  const need = (label, fg, bg, min) => { const r = contrast(fg, bg); pairs++; worst = Math.min(worst, r / min); if (r < min) say('error', label, `${fg} on ${bg} is ${r.toFixed(2)}:1, needs ${min}:1`); };
  for (const m of ['dark', 'light']) {
    const c = C[m], hex = k => c[k].$value.hex, on = (k, b) => (c[k].$value.alpha < 1 ? over(hex(k), c[k].$value.alpha, b) : hex(k));
    for (const s of ['room', 'pane', 'raised']) {
      const b = hex(s), wells = [b, on('well', b)];
      for (const w of wells) { need(`${m} ink on ${s}`, hex('ink'), w, 7); need(`${m} inkSoft on ${s}`, hex('inkSoft'), w, 4.5); need(`${m} inkFaint on ${s}`, hex('inkFaint'), w, 4.5); }
      need(`${m} inkGlue on ${s}, large text`, hex('inkGlue'), b, 3);
      need(`${m} control edge on ${s}`, on('lineStrong', b), b, 3);
      for (const n of names) { need(`${m} ${n} words on ${s}`, L[n][m === 'dark' ? 'inkDark' : 'inkLight'].$value.hex, b, 4.5); need(`${m} ${n} marks on ${s}`, L[n][m === 'dark' ? 'beam' : 'fillLight'].$value.hex, b, 3); }
    }
    for (let i = 1; i < 6; i++) need(`${m} chart series ${i}`, hex('series' + i), hex('pane'), 3);
    need(`${m} solid button`, hex('onSolid'), hex('solid'), 7);
    // the button's label also has to survive the light on its lower edge (label sits above the lowest quarter, where the edge is at most 42 percent)
    for (const n of names) need(`${m} solid button lit by ${n}`, hex('onSolid'), over(L[n][m === 'dark' ? 'core' : 'bright'].$value.hex, 0.3, hex('solid')), 4.5);
    // boxed status: words on a 14 percent tint of their own light
    for (const n of names) need(`${m} ${n} boxed status`, L[n][m === 'dark' ? 'inkDark' : 'inkLight'].$value.hex, over(L[n].beam.$value.hex, 0.14, hex('pane')), 4.5);
  }
  for (const n of names) { need(`white words over ${n} shade`, '#ffffff', L[n].shade.$value.hex, 4.5); }
  console.log(`contrast: ${pairs} pairs, closest passes with ${Math.round((worst - 1) * 100)}% to spare`);
  // character rules
  let files = 0;
  for (const f of walk(root)) { if (!/\.(m?js|ts|tsx|css|html|md|json|py|swift|yml)$/.test(f) || /package-lock|OFL/.test(f)) continue; files++; const t = readFileSync(f, 'utf8'), m = /[\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u200b-\u200f\ufeff]/.exec(t); if (m) say('error', `${relative(root, f)}:${t.slice(0, m.index).split('\n').length}`, `has U+${m[0].charCodeAt(0).toString(16).padStart(4, '0')}`, 'use the plain keyboard character'); }
  console.log(`characters: ${files} files`);
  // every icon and object the guide mentions exists
  const objs = existsSync(join(root, 'web/objects/names.json')) ? J('web/objects/names.json') : [], { LINE } = await import('../icons/line.mjs');
  for (const f of walk(join(root, 'guide'))) { if (!/\.(html|js)$/.test(f)) continue; const t = readFileSync(f, 'utf8'); for (const m of t.matchAll(/objects\/([\w-]+?)(?:\.glow)?\.webp/g)) if (!objs.includes(m[1])) say('error', basename(f), `no object called "${m[1]}"`); for (const m of t.matchAll(/data-icon="([\w-]+)"|(?:icon|\bI)\('([\w-]+)'\)/g)) if (!LINE[m[1] ?? m[2]]) say('error', basename(f), `no icon called "${m[1] ?? m[2]}"`); }
} else {
  const web = new Set(['.css', '.html', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte']), rules = [
    // [files, pattern, kind, what, fix]
    [/\.(css|html|jsx|tsx|vue|svelte)$/, /(?:color|background|fill|stroke|border(?:-\w+)?|box-shadow)\s*:\s*[^;{]*#[0-9a-f]{3,8}\b/i, 'error', 'raw color', 'use var(--sill-...) for surfaces and text, var(--light-...) for light'],
    [/\.(css|html|vue|svelte)$/, /font-size\s*:\s*\d*\.?\d+px/i, 'error', 'font size in px ignores the reader\'s setting', 'use a type role: font: var(--sill-type-body)'],
    [/\.(css|html|jsx|tsx|vue|svelte)$/, /transition\s*:\s*all\b/i, 'error', 'transition: all animates things nobody meant to move', 'name the property and use var(--sill-quick) or var(--sill-settle)'],
    [/\.(css|html|vue|svelte)$/, /outline\s*:\s*(none|0)\b/i, 'warn', 'focus outline removed', 'keep the built-in outline, or draw a clearer one'],
    [/\.(css|html|vue|svelte)$/, /text-transform\s*:\s*uppercase/i, 'error', 'all capitals', 'sentence case'],
    [/\.(css|html|vue|svelte)$/, /background-clip\s*:\s*text/i, 'error', 'gradient text', 'use ink'],
    [/\.(css|html|vue|svelte)$/, /@keyframes[^{]+\{[^}]*\b(width|height|top|left|margin)\b/i, 'warn', 'animates layout', 'animate translate, scale or opacity'],
    [/\.(html|jsx|tsx|vue|svelte)$/, /<(div|span)\b[^>]*\bon[Cc]lick/, 'error', 'a div that acts like a button', 'use <button>'],
    [/\.(html|jsx|tsx|vue|svelte)$/, /<button(?![^>]*aria-label)[^>]*data-icon(?!=)[^>]*>/, 'error', 'icon-only button without a name', 'add aria-label'],
    [/\.(html|jsx|tsx|vue|svelte)$/, /<img(?![^>]*\balt=)[^>]*>/, 'error', 'image without alt', 'describe it, or alt="" if it only decorates'],
    [/\.(html|jsx|tsx|vue|svelte)$/, /class(?:Name)?="[^"]*sill-status[^"]*"[^>]*>\s*<\//, 'error', 'status with no words', 'say the state in a word'],
    [/\.(html|jsx|tsx|vue|svelte|swift)$/, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, 'warn', 'emoji used as an icon', 'use a Sill object for a thing, a line icon for an action'],
    [/\.(html|jsx|tsx|vue|svelte|swift)$/, /[\u2014\u2013]/, 'error', 'long dash in copy', 'comma, colon, or a new sentence'],
    [/\.(html|jsx|tsx|vue|svelte|swift)$/, />\s*(Submit|Click here|OK|Oops[^<]*)\s*</, 'warn', 'a label that does not say what happens', 'name the result: Save trip, Send, Delete 3 photos'],
    [/\.swift$/, /Color\((red|hue|\.sRGB|hex)|UIColor\(red|#colorLiteral/, 'error', 'raw color', 'use Color.sill... or the sillLight environment'],
    [/\.swift$/, /\.font\(\.system\(size:\s*\d+\s*\)\)/, 'error', 'fixed font size ignores Dynamic Type', 'use .sillType(...) or a text style'],
    [/\.swift$/, /\.glassEffect\(/, 'warn', 'glass', 'only on floating controls, never on content. Use .sillGlass()'],
    [/\.swift$/, /\.onTapGesture/, 'warn', 'tap gesture', 'use Button, so VoiceOver and keyboards can reach it'],
    [/\.swift$/, /\.shadow\(color:\s*\.black/, 'warn', 'black shadow', 'light leaving the pane takes the place of a shadow'],
  ];
  const files = statSync(target).isDirectory() ? walk(target) : [target]; let n = 0, solids = 0;
  for (const f of files) {
    const e = extname(f); if (!web.has(e) && e !== '.swift') continue; if (/^(sill|icons)\.(css|js)$/.test(basename(f)) || /\.min\./.test(f)) continue; n++;
    const lines = readFileSync(f, 'utf8').split('\n');
    lines.forEach((l, i) => { if (l.includes('sill-ok') || l.length > 4000) return; for (const [ext, re, kind, what, fix] of rules) if (ext.test(f) && re.test(l)) say(kind, `${relative(process.cwd(), f)}:${i + 1}`, what, fix); });
    const text = lines.join('\n'), many = (text.match(/data-kind="solid"|kind="solid"|\.sillSolid|\.sillRoundSolid/g) ?? []).length;
    if (many > 1) say('warn', relative(process.cwd(), f), `${many} solid buttons in one file`, 'one per view. Fine if they are never on screen together');
    solids += many;
  }
  console.log(`checked ${n} files`);
}
console.log(errors ? `\n${errors} to fix, ${warnings} to look at` : `\nclean${warnings ? `, ${warnings} to look at` : ''}`);
process.exit(errors ? 1 : 0);
