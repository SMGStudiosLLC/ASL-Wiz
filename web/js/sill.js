// Sill behavior. One listener set on the document, so it works with plain HTML, React, or anything that
// changes the page later. Every component still works without this file; it adds polish and keyboard reach.
//   import { light, toast, appearance, roll } from './sill.js'

const $ = (el, s) => el.closest?.(s);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'less';

/** Change the light on an element. Pass only what changes. Color never moves alone: a new color also swells once,
 *  because people miss a silent color change at the edge of their sight. */
export function light(el, { color, level, lean, pulse } = {}) {
  if (level !== undefined) el.style.setProperty('--level', Math.min(1, Math.max(0, level)));
  if (lean !== undefined) el.style.setProperty('--lean', Math.min(1, Math.max(-1, lean)));
  if (color !== undefined && color !== el.dataset.light) { el.dataset.light = color; if (pulse === undefined) pulse = 'notice'; }
  if (pulse !== undefined) {
    if (el.dataset.pulse === pulse && pulse === 'notice') { delete el.dataset.pulse; void el.offsetWidth; }
    if (pulse === 'rest') delete el.dataset.pulse; else el.dataset.pulse = pulse;
    if (pulse === 'notice') setTimeout(() => el.dataset.pulse === 'notice' && delete el.dataset.pulse, 1600);
  }
}

/** 'dark', 'light', or 'auto'. Remembered between visits. */
export function appearance(mode) {
  const root = document.documentElement;
  if (mode === undefined) return root.dataset.appearance ?? 'auto';
  if (mode === 'auto') delete root.dataset.appearance; else root.dataset.appearance = mode;
  try { mode === 'auto' ? localStorage.removeItem('sill-appearance') : localStorage.setItem('sill-appearance', mode); } catch {}
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = getComputedStyle(document.body).backgroundColor;
}
try { const m = localStorage.getItem('sill-appearance'); if (m) document.documentElement.dataset.appearance = m; } catch {}

/** Say one thing. toast('Trip saved', { icon: 'check-circle', action: 'Undo', onAction }). Returns a function that closes it.
 *  icon is a line icon's name (needs icons.js) or SVG markup. time is in milliseconds; leave it out and it lasts long enough to read twice. */
let shelf;
export function toast(message, { action, onAction, icon = '', light: color, time } = {}) {
  if (!shelf?.isConnected) { shelf = document.createElement('div'); shelf.className = 'sill-toasts'; shelf.setAttribute('role', 'status'); shelf.setAttribute('aria-live', 'polite'); shelf.popover = 'manual'; document.body.append(shelf); }
  if (shelf.matches(':popover-open')) shelf.hidePopover();
  shelf.showPopover?.();
  while (shelf.children.length > 1) shelf.firstElementChild.remove();
  const t = document.createElement('div'); t.className = 'sill-toast'; if (color) t.dataset.light = color;
  t.innerHTML = icon && !icon.includes('<') ? `<svg class="sill-icon" data-icon="${icon}"></svg>` : icon; const s = document.createElement('span'); s.textContent = message; t.append(s);
  const leave = () => { t.dataset.leaving = ''; setTimeout(() => { t.remove(); if (!shelf.children.length) shelf.hidePopover?.(); }, still() ? 160 : 260); };
  if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action; b.onclick = () => { onAction?.(); leave(); }; t.append(b); }
  shelf.append(t);
  // long enough to read twice, longer when there is something to press, and never while someone is on it
  let left = time ?? Math.max(4000, message.length * 90) + (action ? 3000 : 0), at = performance.now(), id = setTimeout(leave, left);
  const hold = () => { clearTimeout(id); left -= performance.now() - at; }, go = () => { at = performance.now(); id = setTimeout(leave, Math.max(1500, left)); };
  t.addEventListener('pointerenter', hold); t.addEventListener('pointerleave', go); t.addEventListener('focusin', hold); t.addEventListener('focusout', go);
  return leave;
}

/** Count from the number shown to a new one. Digits hold their width, so nothing around them moves. */
export function roll(el, to, { format = n => Math.round(n).toLocaleString(), time = 700 } = {}) {
  const from = el._sill ?? (parseFloat(el.textContent.replace(/[^\d.-]/g, '')) || 0); el._sill = to; cancelAnimationFrame(el._raf);
  if (still()) { el.textContent = format(to); return; }
  const t0 = performance.now(), w = 9.2;
  const step = now => { const t = Math.min(1, (now - t0) / time), x = 1 - Math.exp(-w * t) * (1 + w * t); el.textContent = format(from + (to - from) * (t === 1 ? 1 : x)); if (t < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
}

/** Seconds as people read them: clock(102) is "1:42". */
export const clock = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(Math.floor(s % 60)).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };

/** A countdown that is still right after the phone was locked or the tab was hidden.
 *  const rest = countdown(90, { tick: (left, share) => ..., end: () => ..., awake: true }); rest.add(30); rest.stop();
 *  tick gets whole seconds left and the share left from 1 to 0, ready to be a light's level. awake keeps the screen on while it runs. */
export function countdown(seconds, { tick, end, awake = false } = {}) {
  let until = Date.now() + seconds * 1000, total = seconds, lock, on = true, last = -1;
  const hold = async () => { try { if (awake && on && document.visibilityState === 'visible') { lock = await navigator.wakeLock?.request('screen'); if (!on) lock?.release(); } } catch {} };
  const step = () => { if (!on) return; const ms = Math.max(0, until - Date.now()), left = Math.ceil(ms / 1000); if (left !== last) { last = left; tick?.(left, Math.min(1, ms / 1000 / total)); } if (!ms) { stop(); end?.(); } };
  const seen = () => { if (document.visibilityState === 'visible') { step(); hold(); } }, id = setInterval(step, 200);
  function stop() { on = false; clearInterval(id); document.removeEventListener('visibilitychange', seen); lock?.release?.().catch(() => {}); }
  document.addEventListener('visibilitychange', seen); hold(); step();
  return { stop, add(s) { until += s * 1000; total = Math.max(total, (until - Date.now()) / 1000); last = -1; step(); }, get left() { return Math.max(0, Math.ceil((until - Date.now()) / 1000)); } };
}

const fillSlider = i => { const a = +i.min || 0, b = i.max === '' ? 100 : +i.max; i.style.setProperty('--v', b > a ? (i.value - a) / (b - a) : 0); };
const strip = s => { s.style.setProperty('--_l', s.scrollLeft > 4 ? '36px' : '0px'); s.style.setProperty('--_r', s.scrollLeft + s.clientWidth < s.scrollWidth - 4 ? '36px' : '0px'); };
// an object's light waits for its picture
const wait = i => { if (!i.complete) i.dataset.wait = ''; };
// when the bar needs two rows, the page and the toasts make room for both
const bars = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(es => es.forEach(({ target: b, contentRect: r }) => { const h = b.isConnected ? r.height : 0, s = document.documentElement.style; if (h > 80) s.setProperty('--sill-bar-space', h + 28 + 'px'); else s.removeProperty('--sill-bar-space'); }));
const scan = root => { root.querySelectorAll?.('.sill-bar:not([data-static])').forEach(b => bars?.observe(b)); root.querySelectorAll?.('.sill-object > img[loading="lazy"]').forEach(wait); root.querySelectorAll?.('.sill-slider').forEach(fillSlider); root.querySelectorAll?.('.sill-strip').forEach(strip); };

if (typeof document !== 'undefined' && !document._sill) {
  document._sill = true;
  const ready = () => { scan(document); new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.nodeType === 1 && (n.matches('.sill-slider') ? fillSlider(n) : n.matches('.sill-strip') ? strip(n) : n.matches('.sill-bar:not([data-static])') ? (bars?.observe(n), scan(n)) : scan(n))))).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', ready) : ready();
  addEventListener('touchstart', () => {}, { passive: true });              // lets :active show on iOS Safari
  addEventListener('resize', () => scan(document), { passive: true });
  addEventListener('input', e => e.target.matches?.('.sill-slider') && fillSlider(e.target), true);
  addEventListener('load', e => { if (e.target.dataset?.wait === '') delete e.target.dataset.wait; }, true);
  addEventListener('scroll', e => e.target.matches?.('.sill-strip') && strip(e.target), { capture: true, passive: true });

  // open and close without writing script: data-open="id", data-close
  addEventListener('click', e => {
    const o = $(e.target, '[data-open]'), c = $(e.target, '[data-close]');
    if (o) { const d = document.getElementById(o.dataset.open); if (d && !d.open) { d.showModal(); if (!d.querySelector('[autofocus]')) d.querySelector('.sill-dialog-actions > :is(button, a):not([data-confirm])')?.focus({ preventScroll: true }); } }
    if (c) { const d = $(c, 'dialog'); if (d) d.close(c.value || ''); }
    // light dismiss for browsers without closedby
    if (e.target.matches?.('dialog.sill-sheet, dialog.sill-dialog:not([data-must])') && !('closedBy' in HTMLDialogElement.prototype)) { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) e.target.close(); }
    // choosing from a menu closes it
    const item = $(e.target, '.sill-menu > :is(button, a)'); if (item && !item.hasAttribute('data-stay')) item.parentElement.hidePopover?.();
    // sorting, when a table asks for it: <table class="sill-table" data-sort> with <th><button class="sill-sort">Amount</button></th>
    const th = $(e.target, '.sill-sort') && $(e.target, '.sill-table[data-sort] th'); if (th) sortBy(th);
    // tabs
    const tab = $(e.target, '[role="tab"]'); if (tab) selectTab(tab);
    // steppers: <div class="sill-stepper" data-min="20" data-unit=" kg"><button data-step="-2.5"><output data-value="60">60 kg</output><button data-step="2.5">
    const st = $(e.target, '[data-step]'); if (st) { const w = $(st, '.sill-stepper'), out = w?.querySelector('output'); if (out) { const lo = +(w.dataset.min ?? -Infinity), hi = +(w.dataset.max ?? Infinity), was = +(out.dataset.value ?? parseFloat(out.value)), v = +Math.min(hi, Math.max(lo, was + +st.dataset.step)).toFixed(6); if (v !== was) { out.dataset.value = v; out.value = v.toLocaleString() + (w.dataset.unit ?? ''); w.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: v })); } w.querySelectorAll('[data-step]').forEach(b => (b.disabled = +b.dataset.step < 0 ? v <= lo : v >= hi)); } }
  });

  /** Text sorts A to Z first, numbers largest first. A cell can carry its real value: <td data-value="2026-12-03">Dec 3</td> */
  const sortBy = th => {
    const table = $(th, 'table'), i = th.cellIndex, was = th.getAttribute('aria-sort'), num = th.hasAttribute('data-num'), down = was ? was === 'ascending' : num;
    table.querySelectorAll('th[aria-sort]').forEach(h => h.removeAttribute('aria-sort')); th.setAttribute('aria-sort', down ? 'descending' : 'ascending');
    const value = r => { const c = r.cells[i], v = c?.dataset.value ?? c?.textContent.trim() ?? ''; return num && !c?.dataset.value ? v.replace(/[^\d.-]/g, '') : v; };
    const order = (a, b) => { const x = value(a), y = value(b), d = x !== '' && y !== '' && !isNaN(x) && !isNaN(y) ? x - y : x.localeCompare(y, undefined, { numeric: true }); return down ? -d : d; };
    for (const body of table.tBodies) body.append(...[...body.rows].sort(order));
  };

  const selectTab = tab => { const list = $(tab, '[role="tablist"]'); if (!list || tab.getAttribute('aria-selected') === 'true') return; list.querySelectorAll('[role="tab"]').forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on; }); tab.dispatchEvent(new CustomEvent('sill:select', { bubbles: true })); };

  addEventListener('keydown', e => {
    const k = e.key, menu = $(e.target, '.sill-menu'), list = $(e.target, '[role="tablist"]');
    if (menu && /^(Arrow(Up|Down)|Home|End)$/.test(k)) { const xs = [...menu.querySelectorAll(':scope > :is(button, a):not(:disabled)')], i = xs.indexOf(document.activeElement); xs.at(k === 'Home' ? 0 : k === 'End' ? -1 : k === 'ArrowDown' ? (i + 1) % xs.length : i - 1)?.focus(); e.preventDefault(); }
    else if (menu && k.length === 1 && /\S/.test(k)) { const xs = [...menu.querySelectorAll(':scope > :is(button, a)')], i = xs.indexOf(document.activeElement); [...xs.slice(i + 1), ...xs.slice(0, i + 1)].find(x => x.textContent.trim().toLowerCase().startsWith(k.toLowerCase()))?.focus(); }
    else if (list && /^(Arrow(Left|Right)|Home|End)$/.test(k)) { const xs = [...list.querySelectorAll('[role="tab"]')], i = xs.indexOf(document.activeElement), d = getComputedStyle(list).direction === 'rtl' ? -1 : 1, t = xs.at(k === 'Home' ? 0 : k === 'End' ? -1 : (i + (k === 'ArrowRight' ? d : -d) + xs.length) % xs.length); t.focus(); selectTab(t); e.preventDefault(); }
    // Enter sends a prompt, Shift+Enter makes a new line, and nothing fires while an input method is composing
    else if (k === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches?.('.sill-prompt textarea')) { e.preventDefault(); if (e.target.value.trim()) $(e.target, 'form')?.requestSubmit(); }
  });
  addEventListener('toggle', e => { if (e.target.matches?.('.sill-menu') && e.newState === 'open') e.target.querySelector('[aria-current], :is(button, a):not(:disabled)')?.focus({ preventScroll: true }); }, true);

  // sheets follow the finger one to one, then settle or leave based on speed as well as distance
  let drag;
  addEventListener('pointerdown', e => { const g = $(e.target, '.sill-grab'); if (!g || !e.isPrimary) return; const s = $(g, '.sill-sheet'); drag = { s, g, y: e.clientY, t: e.timeStamp, last: e.clientY, v: 0 }; s.dataset.dragging = ''; g.setPointerCapture(e.pointerId); });
  addEventListener('pointermove', e => { if (!drag || !e.isPrimary) return; const d = e.clientY - drag.y, dt = Math.max(1, e.timeStamp - drag.t); drag.v = 0.7 * ((e.clientY - drag.last) / dt) + 0.3 * drag.v; drag.last = e.clientY; drag.t = e.timeStamp; drag.s.style.setProperty('--_drag', (d > 0 ? d : -Math.sqrt(-d) * 2.2) + 'px'); });
  const drop = e => { if (!drag || (e.isPrimary === false)) return; const { s, y, v } = drag, d = (e.clientY ?? y) - y; drag = null; delete s.dataset.dragging; if (e.type === 'pointerup' && (d > s.offsetHeight * 0.4 || v > 0.55)) { s.close(); setTimeout(() => s.style.removeProperty('--_drag'), 420); } else requestAnimationFrame(() => s.style.setProperty('--_drag', '0px')); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', () => drag && drop({ type: 'blur' }));

  // tips: <button aria-describedby="t1"> with <div id="t1" class="sill-tip" popover="hint">
  let tip, tipAt = 0;
  const tipFor = el => { const b = $(el, '[aria-describedby]'); const t = b && document.getElementById(b.getAttribute('aria-describedby')); return t?.matches('.sill-tip') ? [b, t] : null; };
  const showTip = (el, wait) => { const m = tipFor(el); if (!m) return; clearTimeout(tip); tip = setTimeout(() => { m[1].style.positionAnchor = m[0].style.anchorName ||= '--' + m[1].id; try { m[1].showPopover({ source: m[0] }); } catch { try { m[1].showPopover(); } catch {} } }, performance.now() - tipAt < 400 ? 0 : wait); };
  const hideTip = el => { const m = tipFor(el); if (!m) return; clearTimeout(tip); if (m[1].matches(':popover-open')) { tipAt = performance.now(); m[1].hidePopover(); } };
  addEventListener('pointerover', e => e.pointerType === 'mouse' && showTip(e.target, 550)); addEventListener('pointerout', e => hideTip(e.target));
  addEventListener('focusin', e => e.target.matches?.(':focus-visible') && showTip(e.target, 0)); addEventListener('focusout', e => hideTip(e.target));
}
