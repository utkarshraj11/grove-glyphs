export const camel = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
export const pascal = (id: string) => camel(id).replace(/^./, c => c.toUpperCase());

// ---------- brand colours that stay visible on both pages ----------

const PAGE = { dark: '#151412', light: '#f8f7f4' }, INK = { dark: '#efede8', light: '#1c1b19' };
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (h: string) => rgb(h).map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Lightness moves in OKLCH, so a navy becomes a clear blue on a dark page, not a grey.
const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGam = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
function lch(h: string): [number, number, number] {
  const [r, g, b] = rgb(h).map(v => toLin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}
/** OKLCH to hex, giving up chroma only as far as the screen's gamut asks. */
function fromLch(L: number, C: number, H: number): string {
  for (;; C *= 0.95) {
    const A = C * Math.cos(H), B = C * Math.sin(H);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (C < 0.001 || c.every(v => v > -0.001 && v < 1.001)) return hex(c.map(v => 255 * toGam(Math.min(1, Math.max(0, v)))));
  }
}

function fit(color: string, page: 'dark' | 'light'): string {
  const [L, C, H] = lch(color);
  if (C < 0.02) return INK[page]; // a black or white logo is drawn in the page's ink
  // Very dark brand colours carry little chroma; give them enough to still read as their hue.
  const c = page === 'dark' && L < 0.45 ? Math.max(C, 0.11) : C;
  for (let l = L; l >= 0 && l <= 1; l += page === 'dark' ? 0.01 : -0.01) {
    const h = l === L ? color.toLowerCase() : fromLch(l, c, H);
    if (contrast(h, PAGE[page]) >= 4.5) return h;
  }
  return INK[page];
}
export const forDark = (c: string) => fit(c, 'dark');
export const forLight = (c: string) => fit(c, 'light');
