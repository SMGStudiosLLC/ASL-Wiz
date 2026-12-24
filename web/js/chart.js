// Charts for Sill: bars and lines, nothing to install.
//   chart(el, { type: 'bars', label: 'Kilometers per day', labels: ['Mon', ...], values: [4, 6, ...], lit: 4, unit: ' km' })
//   chart(el, { type: 'line', label: 'Balance', labels, series: [{ name: 'This year', values }, { name: 'Last year', values }], target: { name: 'Goal', value: 80 } })
// A line whose values sit far from zero starts its axis just below them, so change can be seen; bars always start at zero. Set min to decide yourself.
// One series takes the light around it. In bars, only the one the sentence is about is lit; the rest stay quiet.
// Pointer, touch and arrow keys read out values, and the same numbers sit in a table for screen readers.
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) if (a[k] !== undefined) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };
const nice = max => { const p = 10 ** Math.floor(Math.log10(max || 1)), f = max / p; return [1, 2, 3, 4, 5, 6, 8, 10].find(s => f <= s + 1e-9) * p; };
const short = n => (Math.abs(n) >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : Math.abs(n) >= 1e4 ? +(n / 1e3).toFixed(1) + 'K' : (+n.toFixed(2)).toLocaleString());

export function chart(box, o) {
  box._sill?.stop(); const series = (o.series ?? [{ name: o.label, values: o.values }]).slice(0, 5), many = series.length > 1, bars = o.type !== 'line';
  const fmt = o.format ?? (n => short(n) + (o.unit ?? '')), H = o.height ?? 200, top = nice(Math.max(o.target?.value ?? 0, ...series.flatMap(s => s.values.map(v => v ?? 0))) * (bars ? 1.01 : 1.01));
  const all = series.flatMap(s => s.values.filter(v => v != null)).concat(o.target?.value ?? []), least = Math.min(...all), most = Math.max(...all);
  let low = 0, high = top; if (!bars && (o.min !== undefined || least > most * 0.55)) { let p = 10 ** Math.floor(Math.log10((most - (o.min ?? least)) / 2 || Math.abs(most) / 10 || 1)), k = 0, s; do { s = [1, 2, 2.5, 5, 10, 20, 50][k++] * p; low = o.min ?? Math.floor(least / s) * s; } while (low + 2 * s < most && k < 7); if (least === most && o.min === undefined) low -= s; high = low + 2 * s; }
  const color = i => (many ? `var(--sill-series-${i + 1})` : 'var(--light-fill)'); let at = -1, W = 0;
  box.classList.add('sill-chart'); box.replaceChildren();
  if (many) { const l = document.createElement('div'); l.className = 'sill-chart-key'; series.forEach((s, i) => { const k = document.createElement('span'); k.style.setProperty('--c', color(i)); k.textContent = s.name; l.append(k); }); box.append(l); }
  const plot = document.createElement('div'); plot.className = 'sill-chart-plot'; plot.tabIndex = 0; plot.setAttribute('role', 'group'); plot.setAttribute('aria-label', `${o.label}. Chart. Use the arrow keys to read each value.`);
  const svg = el('svg', { height: H, 'aria-hidden': 'true' }), tip = document.createElement('div'); tip.className = 'sill-chart-tip'; tip.setAttribute('role', 'status'); tip.hidden = true; plot.append(svg, tip); box.append(plot);
  const table = document.createElement('table'); const row = (t, xs) => { const r = document.createElement('tr'); xs.forEach((x, i) => { const c = document.createElement(t === 'h' || i === 0 ? 'th' : 'td'); c.textContent = x; r.append(c); }); table.append(r); };
  const cap = document.createElement('caption'); cap.textContent = o.label; table.append(cap); row('h', ['', ...series.map(s => s.name)]); o.labels.forEach((l, i) => row('d', [l, ...series.map(s => (s.values[i] == null ? 'No value' : fmt(s.values[i])))])); const words = document.createElement('div'); words.className = 'sill-visually-hidden'; words.append(table); box.append(words);

  const at0 = k => low + (high - low) * k, L = () => 8 + Math.max(...[0, 0.5, 1].map(k => fmt(at0(k)).length)) * 7.4, padT = 10, padB = 26, y = v => padT + (H - padT - padB) * (1 - (v - low) / (high - low));
  let x = () => 0, step = 1, dots = [];
  function draw() {
    W = plot.clientWidth; if (!W) return; svg.setAttribute('width', W); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren(); dots = [];
    const left = L(), n = o.labels.length, w = W - left; step = bars ? w / n : w / Math.max(1, n - 1 + 0.5); x = i => left + (bars ? step * (i + 0.5) : step * i + step * 0.12);
    for (const k of [0, 0.5, 1]) { svg.append(el('line', { x1: left, x2: W, y1: y(at0(k)), y2: y(at0(k)), class: k || low ? 'grid' : 'base' })); svg.append(el('text', { x: left - 8, y: y(at0(k)) + 4, 'text-anchor': 'end' }, fmt(at0(k)))); }
    const every = Math.ceil(n / Math.max(1, Math.floor(w / 46))); // bars count labels from the start, a line from its newest point
    const shows = i => (bars ? i === o.lit || (i % every === 0 && !(Math.abs(i - o.lit) * step < 46 && every > 1)) : (n - 1 - i) % every === 0);
    o.labels.forEach((l, i) => { if (shows(i)) svg.append(el('text', { x: x(i), y: H - 6, 'text-anchor': !bars && i === 0 ? 'start' : !bars && i === n - 1 ? 'end' : 'middle', class: i === o.lit ? 'on' : '' }, l)); });
    if (bars) {
      const g = Math.min(24, (step * 0.62) / series.length), all = g * series.length + 2 * (series.length - 1);
      series.forEach((s, k) => s.values.forEach((v, i) => { if (v == null) return; const h = Math.max(v > 0 ? 2 : 0, y(0) - y(v)), bx = x(i) - all / 2 + k * (g + 2), r = Math.min(4, g / 2, h), quiet = !many && o.lit !== undefined && i !== o.lit; svg.append(el('path', { d: `M${bx},${y(0)}v${-(h - r)}q0,${-r} ${r},${-r}h${g - 2 * r}q${r},0 ${r},${r}v${h - r}z`, class: 'bar' + (quiet ? ' quiet' : ''), style: quiet ? undefined : `--c:${color(k)}`, 'data-i': i })); if (i === o.lit && !many) svg.append(el('text', { x: x(i), y: y(v) - 8, 'text-anchor': 'middle', class: 'on' }, fmt(v))); }));
    } else {
      series.forEach((s, k) => { const pts = s.values.map((v, i) => (v == null ? null : [x(i), y(v)])), d = pts.map((p, i) => (p ? (pts[i - 1] ? 'L' : 'M') + p : '')).join(''), last = pts.findLastIndex(Boolean);
        if (!many && !low) svg.append(el('path', { d: `${d}L${pts[last][0]},${y(0)}L${pts.find(Boolean)[0]},${y(0)}Z`, class: 'wash', style: `--c:${color(k)}` })); svg.append(el('path', { d, class: 'line', style: `--c:${color(k)}` })); svg.append(el('circle', { cx: pts[last][0], cy: pts[last][1], r: 5, class: 'dot', style: `--c:${color(k)}` })); });
    }
    if (o.target) { const t = y(o.target.value); svg.append(el('line', { x1: left, x2: W, y1: t, y2: t, class: 'target' })); svg.append(el('text', { x: W, y: t - 7, 'text-anchor': 'end', class: 'on' }, `${o.target.name} ${fmt(o.target.value)}`)); }
    if (at >= 0) show(at);
  }
  function show(i) {
    at = i; svg.querySelectorAll('.cross,.pick').forEach(e => e.remove()); svg.querySelectorAll('.bar').forEach(b => b.classList.toggle('dim', i >= 0 && +b.dataset.i !== i));
    if (i < 0) { tip.hidden = true; return; }
    if (!bars) { svg.append(el('line', { x1: x(i), x2: x(i), y1: padT, y2: y(low), class: 'cross' })); series.forEach((s, k) => s.values[i] != null && svg.append(el('circle', { cx: x(i), cy: y(s.values[i]), r: 5, class: 'dot pick', style: `--c:${color(k)}` }))); }
    tip.replaceChildren(); const t = document.createElement('small'); t.textContent = o.labels[i]; tip.append(t); series.forEach((s, k) => { const r = document.createElement('span'); if (many) r.style.setProperty('--c', color(k)); r.textContent = (many ? s.name + ' ' : '') + (s.values[i] == null ? 'No value' : fmt(s.values[i])); tip.append(r); });
    tip.hidden = false; const tw = tip.offsetWidth; tip.style.translate = `${Math.max(0, Math.min(W - tw, x(i) - tw / 2))}px 0`;
  }
  const near = e => { const r = svg.getBoundingClientRect(), px = e.clientX - r.left; let b = 0; o.labels.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(b) - px)) b = i; }); return b; };
  const on = { pointermove: e => show(near(e)), pointerdown: e => show(near(e)), pointerleave: e => e.pointerType === 'mouse' && show(-1), blur: () => show(-1), keydown: e => { const n = o.labels.length, k = e.key, i = k === 'ArrowRight' ? Math.min(n - 1, at + 1) : k === 'ArrowLeft' ? Math.max(0, at < 0 ? n - 1 : at - 1) : k === 'Home' ? 0 : k === 'End' ? n - 1 : k === 'Escape' ? -1 : null; if (i !== null) { show(i); e.preventDefault(); } } };
  for (const k in on) plot.addEventListener(k, on[k]); const ro = new ResizeObserver(() => plot.clientWidth !== W && draw()); ro.observe(plot); draw();
  return (box._sill = { draw, stop: () => { ro.disconnect(); } });
}
