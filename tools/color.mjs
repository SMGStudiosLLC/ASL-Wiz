// OKLCH color math, contrast, and gamut mapping. No dependencies.
const rad = Math.PI / 180;
export const toLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const toGamma = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function oklchToLinear([L, C, H], p3 = false) {
  const a = C * Math.cos(H * rad), b = C * Math.sin(H * rad);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const u = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  if (!p3) return [r, g, u];
  return [0.8224619687 * r + 0.1775380313 * g, 0.0331941989 * r + 0.9668058011 * g, 0.0170826307 * r + 0.0723974407 * g + 0.9105199286 * u];
}
const fits = v => v.every(x => x >= -0.0005 && x <= 1.0005);

/** Lower chroma until the color fits, keeping lightness and hue. Clipping channels would bend the hue. */
export function fit([L, C, H], p3 = false) {
  if (fits(oklchToLinear([L, C, H], p3))) return [L, C, H];
  let lo = 0, hi = C;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; fits(oklchToLinear([L, mid, H], p3)) ? (lo = mid) : (hi = mid); }
  return [L, lo, H];
}
const clamp = x => Math.min(1, Math.max(0, x));
export const toHex = lch => '#' + oklchToLinear(fit(lch)).map(c => Math.round(clamp(toGamma(clamp(c))) * 255).toString(16).padStart(2, '0')).join('');
export const toP3 = lch => oklchToLinear(fit(lch, true), true).map(c => +clamp(toGamma(clamp(c))).toFixed(4));
export function hexToOklch(hex) {
  const [r, g, b] = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) / rad + 360) % 360];
}
export const luminance = hex => { const [r, g, b] = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Lay a translucent color over an opaque one. */
export const over = (fg, alpha, bg) => '#' + [1, 3, 5].map(i => Math.round(parseInt(fg.slice(i, i + 2), 16) * alpha + parseInt(bg.slice(i, i + 2), 16) * (1 - alpha)).toString(16).padStart(2, '0')).join('');
/** Move lightness until the color reaches a contrast ratio on every given background. */
export function solveL([L, C, H], bgs, ratio, dir) {
  for (let l = L; l > 0.05 && l < 0.99; l += dir * 0.004) { const h = toHex([l, C, H]); if (bgs.every(b => contrast(h, b) >= ratio)) return [+l.toFixed(3), C, H]; }
  throw new Error(`no lightness reaches ${ratio} for hue ${H}`);
}
