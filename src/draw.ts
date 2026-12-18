// Text in, strokes out: the only drawing code the package ships. Icons travel
// as characters (a few hundred bytes) and become paths when they're shown.
import { CELL, STROKES } from './characters.ts';

/** How many characters an icon is across, and the sizes that suits. */
export type Cut = 12 | 16 | 24;
export const CUTS: readonly Cut[] = [24, 16, 12];

export interface Glyph {
  id: string;
  title: string;
  group: string;
  /** Characters by cut: rows joined with "\n", trailing spaces trimmed. */
  art: Readonly<Record<Cut, string>>;
  /** The brand's colour, adjusted to stay visible on a dark or a light page. */
  color: { dark: string; light: string };
  /** What the drawing shows, for the originals. */
  note?: string;
}

/** Small icons need fewer, heavier characters, so each size range has its own drawing. */
export const cutFor = (px: number): Cut => (px <= 36 ? 12 : px <= 68 ? 16 : 24);

const WIDTH: Record<Cut, number> = { 24: 3, 16: 3.8, 12: 4.8 };
const DOT: Record<Cut, number> = { 24: 4.8, 16: 6, 12: 7.6 };

export interface Paths { lines: string; dots: string; box: string; lineWidth: number; dotWidth: number }

/** The strokes for a block of characters. Two paths, because dots are drawn heavier than lines. */
export function toPaths(art: string, cut: Cut): Paths {
  const rows = art.split('\n');
  const out = { lines: '', dots: '' }, pen = { lines: [0, 0], dots: [0, 0] };
  const add = (x: number, y: number, d: string, ex: number, ey: number) => {
    const k = d === 'h0' ? 'dots' : 'lines', [px, py] = pen[k];
    const dx = x - px, dy = y - py;
    out[k] += `${out[k] ? 'm' : 'M'}${dx}${dy < 0 ? '' : ' '}${dy}${d}`;
    pen[k] = [ex, ey];
  };
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c], x = c * CELL, y = r * CELL;
      if (ch === '-') { // a run of dashes is one line
        let n = 1;
        while (row[c + n] === '-') n++;
        add(x + 1, y + 10, `h${n * CELL - 2}`, x + n * CELL - 1, y + 10);
        c += n - 1;
        continue;
      }
      for (const [sx, sy, d, ex, ey] of STROKES[ch] ?? []) add(x + sx, y + sy, d, x + ex, y + ey);
    }
  });
  return { ...out, box: `0 0 ${cut * CELL} ${cut * CELL}`, lineWidth: WIDTH[cut], dotWidth: DOT[cut] };
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export interface SvgOptions { cut?: Cut; size?: number; /** Any CSS colour. Defaults to currentColor. */ color?: string; /** Read aloud; left out, the icon is hidden from screen readers. */ title?: string }

/** A standalone SVG. */
export function toSvg(glyph: Pick<Glyph, 'art'>, { size, cut = size ? cutFor(size) : 24, color = 'currentColor', title }: SvgOptions = {}): string {
  const p = toPaths(glyph.art[cut], cut);
  return `<svg xmlns="http://www.w3.org/2000/svg"${size ? ` width="${size}" height="${size}"` : ''} viewBox="${p.box}" fill="none" stroke="${esc(color)}" stroke-linecap="round" stroke-linejoin="round"${title ? ` role="img"><title>${esc(title)}</title>` : ' aria-hidden="true">'}`
    + (p.lines && `<path stroke-width="${p.lineWidth}" d="${p.lines}"/>`)
    + (p.dots && `<path stroke-width="${p.dotWidth}" d="${p.dots}"/>`) + '</svg>';
}

/**
 * The icon as text. Characters in a terminal or code block are about twice as
 * tall as they are wide, so each is followed by a space to keep the shape;
 * `tight` leaves the spaces out.
 */
export function toText(glyph: Pick<Glyph, 'art'>, { cut = 24, tight = false }: { cut?: Cut; tight?: boolean } = {}): string {
  const rows = glyph.art[cut].split('\n');
  while (rows.length && !rows[0]) rows.shift();
  while (rows.length && !rows.at(-1)) rows.pop();
  return rows.map(r => (tight ? r : [...r].join(' ')).trimEnd()).join('\n');
}
