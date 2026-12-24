import { ICONS, icon } from './js/icons.js';
import { chart } from './js/chart.js';
import { light, toast, appearance, roll } from './js/sill.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = s => s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ');
const object = (n, size, glow = 0, alt = '') => `<span class="sill-object" style="--_s:${size}px;--glow-level:${glow}"><img src="objects/${n}.webp" alt="${alt}" width="${size}" height="${size}" loading="lazy" decoding="async">${glow ? `<i style="mask-image:url(objects/${n}.glow.webp)"></i>` : ''}</span>`;
const LIGHTS = ['ember', 'honey', 'leaf', 'tide', 'sky', 'iris', 'rose', 'moon', 'alert'];
const copy = async (text, what = 'Copied') => { try { await navigator.clipboard.writeText(text); toast(what, { icon: icon('check-circle') }); } catch { toast('Copying is blocked here. Select the text instead.'); } };
addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) copy($(b.dataset.copy).textContent); });

/* ---- the window: objects on a sill, and a light you can move */
{
  const win = $('#top'), hour = new Date().getHours(), names = ['plant', 'mug', 'book', 'camera', 'sun-cloud', 'headphones', 'bell', 'key', 'globe'];
  win.dataset.light = hour < 5 || hour > 20 ? 'iris' : hour > 10 && hour < 17 ? 'sky' : 'ember';
  const fit = () => (innerWidth < 520 ? 5 : innerWidth < 800 ? 7 : 9);
  let items = [], n = 0;
  const lay = () => { if (fit() === n) return; n = fit(); $('#ledge').innerHTML = (n === 5 ? ['plant', 'mug', 'camera', 'headphones', 'bell'] : names.slice(0, n)).map(x => object(x, 142, 0.5).replace('--_s:142px;', '').replace('loading="lazy"', 'fetchpriority="high"')).join(''); items = $$('#ledge .sill-object'); };
  lay(); let tick = false, to = { x: 0.24, y: 0.5 }, at = { ...to }, touched = 0, box, id;
  const measure = () => { box = win.getBoundingClientRect(); items.forEach(i => { const r = i.getBoundingClientRect(); i._x = ((r.left + r.width / 2 - box.left) / box.width - 0.5) * 2; }); };
  const paint = () => { win.style.setProperty('--lean', at.x.toFixed(4)); win.style.setProperty('--level', at.y.toFixed(4)); for (const i of items) { const d = Math.abs(i._x - at.x * 0.9); i.style.setProperty('--glow-level', (Math.min(1, 0.12 + at.y * 1.35 * Math.exp(-d * d * 3.2))).toFixed(3)); } };
  const loop = t => { if (t - touched > 3500) to = { x: Math.sin(t / 5200) * 0.72, y: 0.5 + Math.sin(t / 3700) * 0.09 }; at.x += (to.x - at.x) * 0.055; at.y += (to.y - at.y) * 0.055; if (t - touched < 4500 || (tick = !tick)) paint(); id = requestAnimationFrame(loop); };
  const move = e => { if (still) return; const r = win.getBoundingClientRect(); touched = performance.now(); to = { x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)), y: 0.3 + 0.55 * (1 - (e.clientY - r.top) / r.height) }; };
  win.addEventListener('pointermove', move); win.addEventListener('pointerdown', move);
  measure(); paint(); addEventListener('resize', () => { lay(); measure(); paint(); });
  if (!still) new IntersectionObserver(e => { cancelAnimationFrame(id); if (e[0].isIntersecting) id = requestAnimationFrame(loop); }).observe(win);
}

/* ---- four things the light can say */
{
  const pct = v => Math.round(v * 100), side = v => (v > 0.18 ? 'right' : v < -0.18 ? 'left' : 'middle');
  const SAY = {
    ember: (v, s) => { const m = Math.max(10, Math.round((1 - v) * 50) * 10); return s === 'middle' ? `Keep straight for <b>${m} m</b>` : `Turn <b>${s}</b> in <b>${m} m</b>`; },
    honey: v => `Your tea is ready in <b>${Math.max(1, Math.round(v * 5))} minute${Math.round(v * 5) > 1 ? 's' : ''}</b>`,
    leaf: v => (v > 0.97 ? '<b>Everything</b> is backed up' : `<b>${pct(v)}%</b> of your photos are backed up`),
    tide: v => `You drank <b>${Math.round(v * 8)}</b> of <b>8 glasses</b> today`,
    sky: (v, s) => `<b>${pct(v)}%</b> chance of rain${s === 'middle' ? '' : `, coming from the <b>${s === 'right' ? 'east' : 'west'}</b>`}`,
    iris: v => `Your song is <b>${pct(v)}%</b> made`,
    rose: (v, s) => (s === 'middle' ? `<b>Ana</b> is <b>${Math.max(1, Math.round((1 - v) * 20))} minutes</b> away` : `<b>Ana</b> is on your <b>${s}</b>, <b>${Math.max(1, Math.round((1 - v) * 20))} minutes</b> away`),
    moon: v => `Quiet for <b>${Math.max(1, Math.round(v * 8))} more hour${Math.round(v * 8) > 1 ? 's' : ''}</b>`,
    alert: v => `<b>${Math.max(1, Math.round((1 - v) * 20))}%</b> battery left. <b>Plug in now</b>`,
  };
  const st = { color: 'ember', level: 0.62, lean: 0.5, pulse: 'rest' }, demo = $('#demo');
  const f = v => String(+v.toFixed(2)).replace(/^(-?)0\./, '$1.');
  const show = change => {
    Object.assign(st, change); const s = side(st.lean);
    $('#demo-say').innerHTML = SAY[st.color](st.level, s) + (st.pulse === 'breathe' ? '. <b>Listening</b>' : st.pulse === 'work' ? '. <b>Checking again</b>' : '');
    $('#o-level').textContent = pct(st.level) + '%'; $('#o-lean').textContent = s;
    $('#demo-code').textContent = `<section class="sill-instrument" data-light="${st.color}"${st.pulse === 'rest' ? '' : ` data-pulse="${st.pulse}"`} style="--level: ${f(st.level)}; --lean: ${f(st.lean)}">\n\nSillInstrument(level: ${+st.level.toFixed(2)}, lean: ${+st.lean.toFixed(2)}${st.pulse === 'rest' ? '' : `, pulse: .${st.pulse}`}) { ... }.sillLight(.${st.color})`;
    light(demo, change);
    demo.style.transition = 'level' in change || 'lean' in change ? 'none' : '';
  };
  $('#lamps').insertAdjacentHTML('beforeend', LIGHTS.map(l => `<label data-light="${l}"><input type="radio" name="lamp" value="${l}" ${l === 'ember' ? 'checked' : ''}><i></i>${T(l)}</label>`).join(''));
  $('#lamps').onchange = e => show({ color: e.target.value }); $('#k-level').oninput = e => show({ level: e.target.value / 100 }); $('#k-lean').oninput = e => show({ lean: e.target.value / 100 }); $('#k-pulse').onchange = e => show({ pulse: e.target.value }); show({});
}

/* ---- working screens */
{
  const look = () => { const r = document.documentElement, a = r.dataset.appearance ?? r.dataset.theme; return a === 'dark' || a === 'light' ? a : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; };
  const S = [['drive', 'Drive. The light climbs and leans as the turn gets close'], ['weather', 'Weather. Drag through the day and watch the sky change'], ['today', 'Today. An assistant that shows its work and can be stopped'], ['make', 'Make. Build something by describing it'], ['timer', 'Timer. The light is the time you have left'], ['customize', 'Customize. Settings, with a light of your own']];
  $('#phones').innerHTML = S.map(([n, c]) => `<figure><div class="glass"><iframe src="screens/${n}.html#${look()}" title="${c.split('.')[0]}, a working example" loading="lazy"></iframe></div><figcaption>${c}</figcaption></figure>`).join('');
  { const box = $('#desk .screen'), f = box.firstElementChild; f.src = `screens/desk.html#${look()}`; new ResizeObserver(() => (f.style.scale = box.clientWidth / f.offsetWidth)).observe(box); }
  $$('#phones iframe, #desk iframe').forEach(f => f.addEventListener('load', () => setTimeout(() => (f.dataset.ready = ''), 60)));
  const sync = () => { const l = look(); $$('#phones iframe, #desk iframe').forEach(f => { const u = f.getAttribute('src').split('#')[0] + '#' + l; if (f.getAttribute('src') !== u) f.setAttribute('src', u); }); $$('#shots figure').forEach(f => { const i = f.firstElementChild, u = `iphone/${f.dataset.shot}-${l}.webp`; if (i.getAttribute('src') !== u) i.src = u; }); $('#look').firstElementChild.dataset.icon = l === 'dark' ? 'sun' : 'moon'; };
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-appearance', 'data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', sync); sync();
  $('#look').onclick = () => appearance(look() === 'dark' ? 'light' : 'dark');
}

$('#load').onclick = e => { const p = $('#loader'); if (p.ariaBusy === 'true') return; p.setAttribute('aria-busy', 'true'); light(p.parentElement, { level: 0.24, pulse: 'breathe' }); e.target.disabled = true; setTimeout(() => { p.removeAttribute('aria-busy'); light(p.parentElement, { level: 0.5, pulse: 'notice' }); e.target.disabled = false; }, 2600); };

/* ---- objects and lines */
fetch('objects/names.json').then(r => r.json()).then(names => {
  $('#objects-lead').textContent = `Nouns are objects: a bell, a key, a trip. Verbs are lines: share, search, undo. All ${names.length} objects were modeled and rendered in Blender with one camera and one set of studio lights, then rendered a second time lit only from below. That second picture takes on whatever light the object is standing in. Change the light under them and see.`;
  $('#objects').innerHTML = names.map(n => `<button type="button" data-name="${n}" aria-label="Copy ${T(n)}">${object(n, 76, 0.9).replace('--_s:76px;', '')}${T(n)}</button>`).join('');
  $('#objects').onclick = e => { const b = e.target.closest('button'); if (b) copy(b.dataset.name, `Copied "${b.dataset.name}"`); };
});
$('#shelf-lamps').innerHTML = LIGHTS.slice(0, 8).map(l => `<label data-light="${l}"><input type="radio" name="shelf" value="${l}" ${l === 'ember' ? 'checked' : ''}><i></i>${T(l)}</label>`).join('');
$('#shelf-lamps').onchange = e => light($('#shelf'), { color: e.target.value });
{
  const names = Object.keys(ICONS); $('#lines-lead').textContent = `${names.length} icons on one 24 pixel grid with one line weight. Most have a part that lights up when the icon is on: the door of the house, the clapper of the bell, the flap of the envelope. Point at one. On iPhone the matching SF Symbol takes its place.`;
  $('#lines').innerHTML = names.map(n => `<button type="button" data-name="${n}">${icon(n)}${T(n)}</button>`).join('');
  $('#lines').onclick = e => { const b = e.target.closest('button'); if (b) copy(b.dataset.name, `Copied "${b.dataset.name}"`); };
  $('#find').oninput = e => { const q = e.target.value.trim().toLowerCase().replace(/\s+/g, '-'); $$('#lines button').forEach(b => (b.hidden = !b.dataset.name.includes(q))); };
}

/* ---- the pieces */
const I = icon, A = [
  ['Buttons', 'One solid button per view.', `<div class="sill-buttons"><button class="sill-button" data-kind="solid">Start</button><button class="sill-button">Later</button><button class="sill-button" data-kind="plain">Skip</button></div><div class="sill-buttons"><button class="sill-button" data-kind="solid" data-size="s">${I('plus')}New task</button><button class="sill-button" data-size="s">${I('share')}Share</button><button class="sill-button" data-size="s" data-icon aria-label="More">${I('more')}</button></div><div class="sill-buttons"><button class="sill-button" data-kind="solid" id="b-save">Save trip</button><button class="sill-button" disabled>Not yet</button></div>`],
  ['Switch, check, radio', 'A switch acts at once. A check waits for Save.', `<div class="sill-list"><label class="sill-row">${I('moon')}<span class="sill-row-text">Sleep mode</span><input type="checkbox" role="switch" class="sill-switch" checked></label><label class="sill-row">${I('wifi')}<span class="sill-row-text">Only on Wi-Fi</span><input type="checkbox" role="switch" class="sill-switch"></label></div><div><label class="sill-option"><input type="checkbox" class="sill-check" checked>Bring a picnic</label><label class="sill-option"><input type="radio" name="r1" class="sill-radio" checked>By the coast</label><label class="sill-option"><input type="radio" name="r1" class="sill-radio">Through the hills</label></div>`],
  ['Slider and stepper', 'The filled part is lit.', `<label class="sill-visually-hidden" for="s1">Brightness</label><input id="s1" class="sill-slider" type="range" value="64"><div class="sill-line" data-spread><span>Guests</span><div class="sill-stepper" role="group" aria-label="Guests" data-min="1" data-max="12"><button data-step="-1" aria-label="Fewer">${I('minus')}</button><output aria-live="polite">2</output><button data-step="1" aria-label="More">${I('plus')}</button></div></div>`],
  ['Segments and chips', 'Two to five ways to see one thing, or filters you can stack.', `<fieldset class="sill-segments" aria-label="Range">${['Day', 'Week', 'Month'].map((x, i) => `<label><input type="radio" name="seg" ${i === 1 ? 'checked' : ''}>${x}</label>`).join('')}</fieldset><div class="sill-chips" data-toggles>${['Walking', 'Driving', 'Bike'].map((x, i) => `<button class="sill-chip" aria-pressed="${!i}">${x}</button>`).join('')}</div>`],
  ['Fields', 'The label stays. The light comes on under what you type.', `<div class="sill-field"><label for="f1">Trip name</label><input id="f1" class="sill-input" placeholder="Weekend in Big Sur" autocomplete="off"><p class="sill-hint">Only you can see this.</p></div><div class="sill-field"><label for="f2">Email</label><input id="f2" class="sill-input" value="ana@post" aria-invalid="true" aria-describedby="f2e" autocomplete="off"><p class="sill-error" id="f2e">${I('error')}Add the part after the dot, like .com</p></div><div class="sill-field"><label for="f3">Remind me</label><span class="sill-select-wrap"><select id="f3" class="sill-input sill-select"><option>10 minutes before</option><option>1 hour before</option><option>The day before</option></select></span></div>`],
  ['Prompt', 'Where you say what you want.', `<form class="sill-prompt" data-demo><button type="button" class="sill-button" data-kind="plain" data-icon aria-label="Add a file">${I('plus')}</button><textarea id="p1" rows="1" placeholder="Ask or describe anything" aria-label="Ask or describe anything"></textarea><button class="sill-button" data-kind="solid" data-icon aria-label="Send">${I('arrow-up')}</button></form>`],
  ['Rows', 'Objects for things, chevrons for places.', `<div class="sill-list"><a class="sill-row" href="#pieces">${object('book', 28)}<span class="sill-row-text">Reading list</span><span class="sill-row-value">4 added</span></a><a class="sill-row" href="#pieces">${object('bell', 28)}<span class="sill-row-text">Reminders<small>Next one at 5:30</small></span></a><a class="sill-row" href="#pieces">${object('envelope', 28)}<span class="sill-row-text">Email</span><span class="sill-row-value" data-action>Connect</span></a></div>`],
  ['Status and notice', 'Icon, word and color, always together.', `<div class="sill-line"><span class="sill-status" data-light="good">${I('check-circle')}Backed up</span><span class="sill-status" data-light="caution" data-boxed>${I('warning')}Low battery</span><span class="sill-status" data-light="alert" data-boxed>${I('error')}Offline</span></div><div class="sill-notice" data-light="caution">${I('warning')}<strong>Your card expires in March</strong><p>Add a new one so your trips keep going.</p><div class="sill-buttons"><button class="sill-button" data-size="s" data-kind="solid">Update card</button></div></div>`],
  ['Progress', 'Real progress only. It never stalls near the end.', `<div class="sill-progress-line"><progress class="sill-progress" value="0.72" aria-label="Upload"></progress><span>18 of 25</span></div><progress class="sill-progress" aria-label="Looking"></progress><div class="sill-line"><div class="sill-ring" style="--v:.68" role="img" aria-label="68 percent"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/><circle cx="36" cy="36" r="32" pathLength="100"/></svg>68%</div><dl class="sill-stat"><dt>This week</dt><dd id="b-stat">42.6 km</dd><dd class="sill-stat-note">6 more than last week</dd></dl></div>`],
  ['Steps', 'Shows what is really happening, as it happens.', `<ol class="sill-steps"><li data-state="done">${I('check')}<span>Read your 3 notes</span><time>2s</time></li><li data-state="now" aria-current="step"><span>Finding a table for four</span></li><li>${I('clock')}<span>Send the invite</span></li></ol>`],
  ['Menu, sheet, dialog, toast', 'Undo comes first. Ask only when there is no undo.', `<div class="sill-buttons"><button class="sill-button" data-size="s" popovertarget="m1" style="anchor-name:--m1">Menu</button><button class="sill-button" data-size="s" data-open="sh1">Sheet</button><button class="sill-button" data-size="s" data-open="dl1">Dialog</button><button class="sill-button" data-size="s" id="b-toast">Toast</button></div><div id="m1" popover class="sill-menu" style="position-anchor:--m1"><button>${I('edit')}Rename</button><button>${I('copy')}Make a copy</button><button>${I('share')}Share</button><hr><button data-alert>${I('trash')}Delete</button></div>`],
  ['Chart', 'Only the bar the sentence is about is lit.', `<div class="sill-pane"><p class="sill-readout" data-size="s">You drove <b>9.4 km</b> on <b>Friday</b></p><div id="b-chart" style="margin-top:10px"></div></div>`],
  ['Table', 'Figures line up on the right. Press a heading to sort.', `<div class="sill-table-wrap" tabindex="0" role="group" aria-label="Trips"><table class="sill-table" data-sort><thead><tr><th><button class="sill-sort">Trip</button></th><th data-num aria-sort="descending"><button class="sill-sort">Distance</button></th><th data-num><button class="sill-sort">Time</button></th></tr></thead><tbody><tr><td>Big Sur</td><td data-num>228 km</td><td data-num>3:10</td></tr><tr><td>Lake day</td><td data-num>64 km</td><td data-num>0:55</td></tr><tr><td>Airport</td><td data-num>31 km</td><td data-num>0:28</td></tr></tbody></table></div>`],
  ['Questions', 'Opens in place, one at a time.', `<div class="sill-list"><details class="sill-more" name="qa"><summary class="sill-row"><span class="sill-row-text">Can I use it offline?</span></summary><div>Yes. Trips you opened in the last week stay on your phone.</div></details><details class="sill-more" name="qa"><summary class="sill-row"><span class="sill-row-text">Who can see my trips?</span></summary><div>Only you, until you share one.</div></details></div>`],
  ['Empty', 'An object, a sentence, one thing to do.', `<div class="sill-pane"><div class="sill-empty" style="padding:8px 0">${object('package', 112, 0.8)}<h4 class="sill-title-3" style="margin:0">Nothing on the way</h4><p>Orders show up here the moment a shop sends them.</p><button class="sill-button" data-kind="solid">Track a parcel</button></div></div>`],
];
$('#bench').innerHTML = A.map(([t, p, h]) => `<article><h3>${t}</h3><p>${p}</p>${h}</article>`).join('');
document.body.insertAdjacentHTML('beforeend', `<dialog id="sh1" class="sill-sheet" closedby="any" aria-labelledby="sh1t"><span class="sill-grab" aria-hidden="true"></span><header class="sill-sheet-head"><h2 class="sill-title-2" id="sh1t">Share this trip</h2><button class="sill-button" data-icon data-size="s" data-close aria-label="Close">${I('close')}</button></header><div class="sill-list" style="background:var(--sill-well)"><button class="sill-row" data-plain data-close>${object('chat', 28)}<span class="sill-row-text">Send in a message</span></button><button class="sill-row" data-plain data-close>${object('envelope', 28)}<span class="sill-row-text">Email it</span></button></div></dialog><dialog id="dl1" class="sill-dialog" data-must aria-labelledby="dl1t">${object('photo', 88, 0.8)}<h2 class="sill-title-3" id="dl1t">Delete 24 photos for good?</h2><p>They leave every device you own. This cannot be undone.</p><div class="sill-dialog-actions"><button class="sill-button" data-kind="alert" data-confirm data-close>Delete 24 photos</button><button class="sill-button" data-close>Keep them</button></div></dialog>`);
$$('[data-toggles]').forEach(g => (g.onclick = e => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }));
$$('form[data-demo]').forEach(f => (f.onsubmit = e => { e.preventDefault(); const t = f.querySelector('textarea'); if (t.value.trim()) toast('On it', { icon: icon('check-circle') }); t.value = ''; }));
$$('#bench a').forEach(a => a.addEventListener('click', e => e.preventDefault()));
chart($('#b-chart'), { type: 'bars', label: 'Kilometers per day', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [4.2, 6.1, 3.3, 5.8, 9.4, 2.1, 1.2], lit: 4, unit: ' km', height: 170 });
$('#b-toast').onclick = () => toast('Trip archived', { icon: 'archive', action: 'Undo', onAction: () => {} });
$('#b-save').onclick = e => { const b = e.currentTarget; b.setAttribute('aria-busy', 'true'); b.textContent = 'Saving'; setTimeout(() => { b.removeAttribute('aria-busy'); b.textContent = 'Saved'; setTimeout(() => (b.textContent = 'Save trip'), 1600); }, 1900); };

/* ---- lights, type, springs */
const STOPS = ['deep', 'shade', 'body', 'bright', 'core', 'beam'];
$('#ramps').innerHTML = `<div class="ramp head" aria-hidden="true"><span></span><div>${STOPS.map(s => `<span>${T(s)}</span>`).join('')}</div></div>` + LIGHTS.map(l => `<div class="ramp" data-light="${l}"><span>${T(l)}</span><div>${STOPS.map(s => `<button type="button" data-v="--light-${s}" aria-label="Copy ${l} ${s}" style="background:var(--light-${s})"></button>`).join('')}</div></div>`).join('');
$('#ramps').onclick = e => { const b = e.target.closest('button'); if (b) copy(`var(${b.dataset.v})`, `Copied ${b.dataset.v}`); };
{ let t = 0; const el = $('#tick'), f = () => { t += 0.07; el.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}`; }; f(); if (!still) { let id; new IntersectionObserver(e => { clearInterval(id); if (e[0].isIntersecting) id = setInterval(f, 70); }).observe(el); } }
$('#springs').innerHTML = [['press', 'A control answering a finger', '0.18, 0'], ['quick', 'Menus, switches, segments', '0.26, 0'], ['settle', 'Sheets and anything that travels', '0.42, 0'], ['lively', 'Only after a throw or a win', '0.48, 0.24'], ['swell', 'Light changing', '0.9, 0']].map(([n, d, v]) => `<button type="button" data-s="${n}"><i></i><span>${T(n)}. ${d}</span><small>${v}</small></button>`).join('');
$('#springs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = b.firstElementChild, on = !b.hasAttribute('data-go'); i.style.transition = `translate var(--sill-${b.dataset.s})`; b.toggleAttribute('data-go', on); i.style.translate = on ? `${b.clientWidth - 48}px 0` : '0 0'; clearTimeout(b._t); if (on) b._t = setTimeout(() => { b.removeAttribute('data-go'); i.style.translate = '0 0'; }, 1300); };

/* ---- use it */
{
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const block = (id, s) => `<div class="code"><pre id="${id}" tabindex="0">${esc(s)}</pre><button class="sill-button" data-size="s" data-copy="#${id}">Copy</button></div>`;
  const P = {
    html: `<p>Copy the folder web/css (with its fonts), web/js and web/objects next to your page. There is nothing to build.</p>${block('c1', `<link rel="stylesheet" href="css/sill.css">
<script type="module" src="js/sill.js"></script>
<script type="module" src="js/icons.js"></script>

<body data-light="sky">
  <section class="sill-instrument" style="--level: 0.5">
    <p class="sill-readout"><b>21°</b> now in <b>Baku</b></p>
  </section>
  <button class="sill-button" data-kind="solid">
    <svg data-icon="plus"></svg>New place
  </button>
</body>`)}`,
    react: `<p>Build web/react once and copy its dist folder into your app as src/sill. Every piece is typed, and there is nothing else to install.</p>${block('c2', `import './sill/sill.css';
import { Instrument, Readout, Button, Object3D } from './sill';

export function Now({ temp, place, daylight }) {
  return (
    <Instrument light="sky" level={daylight}>
      <Object3D name="sun-cloud" size={96} glow />
      <Readout><b>{temp}°</b> now in <b>{place}</b></Readout>
      <Button kind="solid" icon="plus">New place</Button>
    </Instrument>
  );
}`)}`,
    swift: `<p>In Xcode choose File, Add Package Dependencies, Add Local, and pick the ios folder. It runs on iOS 18 and later, with Liquid Glass from iOS 26.</p>${block('c3', `import Sill
import SwiftUI

struct Now: View {
    let temp: Int, place: String, daylight: Double

    var body: some View {
        SillInstrument(level: daylight) {
            VStack(alignment: .leading, spacing: 20) {
                SillObject(.sunCloud, size: 96, glow: 0.8)
                SillReadout("**\\(temp)°** now in **\\(place)**")
                Button("New place", systemImage: "plus") {}
                    .buttonStyle(.sillSolid)
            }
        }
        .sillLight(.sky)
    }
}`)}`,
    agent: `<p>One command puts Sill into an app, new or existing, together with everything an agent reads: the method, every part with code, example screens and the checks. It works out whether the app is React, iOS or plain web. In an empty folder it also writes a first screen.</p>${block('c4', `npm install
node tools/add.mjs ../my-app`)}<p>Then ask for what you want in your own words. The agent finds the rest by itself. If you like, paste this with it.</p>${block('c5', `Build this with Sill. Read the sill skill first.
Start from the example screen closest to what I am asking for.
Pick one light for the app and say why. Give the light a real measurement.
Run both checks and look at the pictures before you say it is done.`)}`,
  };
  $('#snippets').innerHTML = Object.entries(P).map(([k, h], i) => `<div role="tabpanel" id="u-${k}" aria-labelledby="t-${k}" ${i ? 'hidden' : ''}>${h}</div>`).join('');
}
$('#basis-rows').innerHTML = [
  ['Measured from what you like', 'The corner curve, the height where the glow begins and the way its color shifts come from the pixels of the road map and weather cards. The sentence layout comes from the weather card too. Tesla\'s screen gave the stage: the live thing never leaves, one card sits over it, and the bar never moves. OpenAI\'s small rendered icons led to objects for nouns.'],
  ['Supported by research', 'Movement at the edge of sight is noticed nearly every time, while color changes are missed about a quarter of the time. Up to five colors stay quick to tell apart. No light pattern reads as "it failed", so errors here always use words. Seeing the steps of a job makes the wait feel worth it.'],
  ['Still a bet', 'Nobody has tested height and side of a glow as signals. They should help, and they cost nothing when missed because the words carry the message. Try the light with five people before you lean on it for something important.'],
  ['Things not to believe', 'Dark mode is not easier to read. Small text reads better on light, which is why the light appearance here is a full design and dark never uses thin small type. Springs and soft corners are taste, chosen because springs can be interrupted.'],
].map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('');

/* ---- where you are */
new IntersectionObserver(e => $('#nav').toggleAttribute('data-away', e[0].isIntersecting), { rootMargin: '-55% 0px 0px 0px' }).observe($('#top'));
{ const links = $$('#nav a'), map = new Map(links.map(a => [a.hash.slice(1), a])); const set = a => { links.forEach(l => l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && map.has(e.target.id)) set(map.get(e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' }); let last = links[0]; $$('main > section[id]').forEach(x => { last = map.get(x.id) ?? last; map.set(x.id, last); io.observe(x); }); set(links[0]); }
