// Shared by the example screens: icons, behavior, and following the guide's appearance.
import '../js/icons.js';
export * from '../js/sill.js';
const look = () => { const h = location.hash.slice(1); if (h === 'dark' || h === 'light') document.documentElement.dataset.appearance = h; };
if (self !== top) document.documentElement.style.scrollbarWidth = 'none';
look(); addEventListener('hashchange', look);
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Run only while the screen can be seen. */
export function whileVisible(step) {
  let id, last, on = false;
  const loop = t => { step(Math.min(0.05, (t - (last ?? t)) / 1000)); last = t; id = requestAnimationFrame(loop); };
  const set = v => { if (v === on) return; on = v; cancelAnimationFrame(id); last = undefined; if (v) id = requestAnimationFrame(loop); };
  new IntersectionObserver(e => set(e[0].isIntersecting && !document.hidden)).observe(document.body);
  document.addEventListener('visibilitychange', () => set(!document.hidden));
}
