// Shapes in, characters out. No canvas: the same code drafts the set in Node and
// redraws a visitor's own SVG in the browser.
import { RAMP } from './characters.ts';
import type { Cut } from './draw.ts';

export type Point = [number, number];
type Matrix = readonly [number, number, number, number, number, number];

export interface Shape {
  d: string;
  evenodd?: boolean;
  /** Width of the stroke, for shapes drawn as lines rather than fills. */
  stroke?: number;
  /** Cuts a hole in what's below instead of adding to it. */
  erase?: boolean;
  matrix?: Matrix;
}

// ---------- paths to polygons ----------

const ARGS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

/** Numbers of one command. Arc flags may be packed together ("a1 1 0 01.5.5"). */
function numbers(s: string, arc: boolean): number[] {
  const out: number[] = [], num = /[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/iy, flag = /[\s,]*([01])/y;
  let at = 0;
  for (;;) {
    const k = out.length % 7, re = arc && (k === 3 || k === 4) ? flag : num;
    re.lastIndex = at;
    const m = re.exec(s);
    if (!m) return out;
    out.push(+m[1]);
    at = re.lastIndex;
  }
}

function arcTo(out: Point[], x0: number, y0: number, rx: number, ry: number, rot: number, large: number, sweep: number, x: number, y: number) {
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry || (x0 === x && y0 === y)) { out.push([x, y]); return; }
  const f = rot * Math.PI / 180, cos = Math.cos(f), sin = Math.sin(f);
  const hx = (x0 - x) / 2, hy = (y0 - y) / 2, ux = cos * hx + sin * hy, uy = cos * hy - sin * hx;
  const l = (ux / rx) ** 2 + (uy / ry) ** 2;
  if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const den = (rx * uy) ** 2 + (ry * ux) ** 2;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - den) / den));
  const vx = k * rx * uy / ry, vy = -k * ry * ux / rx;
  const cx = cos * vx - sin * vy + (x0 + x) / 2, cy = sin * vx + cos * vy + (y0 + y) / 2;
  const a0 = Math.atan2((uy - vy) / ry, (ux - vx) / rx);
  let da = Math.atan2((-uy - vy) / ry, (-ux - vx) / rx) - a0;
  if (sweep && da < 0) da += 2 * Math.PI;
  if (!sweep && da > 0) da -= 2 * Math.PI;
  const n = Math.max(2, Math.ceil(Math.abs(da) / 0.15));
  for (let i = 1; i <= n; i++) {
    const a = a0 + da * i / n, px = rx * Math.cos(a), py = ry * Math.sin(a);
    out.push([cos * px - sin * py + cx, sin * px + cos * py + cy]);
  }
}

interface Sub { pts: Point[]; closed: boolean }

/** Flatten SVG path data into subpaths of straight segments. */
export function flatten(d: string): Sub[] {
  const subs: Sub[] = [];
  let pts: Point[] = [], x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0, last = '';
  const open = () => { if (!pts.length) { pts = [[x, y]]; subs.push({ pts, closed: false }); } };
  for (const [, cmd, rest] of d.matchAll(/([mlhvcsqtaz])([^mlhvcsqtaz]*)/gi)) {
    let c = cmd.toLowerCase();
    const rel = c === cmd, n = ARGS[c], a = numbers(rest, c === 'a');
    if (c === 'z') {
      if (subs.length) subs.at(-1)!.closed = true;
      x = sx; y = sy; pts = []; last = c;
      continue;
    }
    for (let i = 0; i + n <= a.length; i += n) {
      const v = a.slice(i, i + n), ox = rel ? x : 0, oy = rel ? y : 0;
      if (c === 'm') { x = ox + v[0]; y = oy + v[1]; sx = x; sy = y; pts = []; open(); c = 'l'; last = 'm'; continue; }
      open();
      if (c === 'l') { x = ox + v[0]; y = oy + v[1]; pts.push([x, y]); }
      else if (c === 'h') { x = ox + v[0]; pts.push([x, y]); }
      else if (c === 'v') { y = oy + v[0]; pts.push([x, y]); }
      else if (c === 'a') { const ex = ox + v[5], ey = oy + v[6]; arcTo(pts, x, y, v[0], v[1], v[2], v[3], v[4], ex, ey); x = ex; y = ey; }
      else {
        // Curves: a smooth command mirrors the previous handle, but only after its own kind.
        const cubic = c === 'c' || c === 's', smooth = c === 's' || c === 't';
        const mirror = smooth && (cubic ? 'cs' : 'qt').includes(last);
        const h1: Point = smooth ? (mirror ? [2 * x - hx, 2 * y - hy] : [x, y]) : [ox + v[0], oy + v[1]];
        const k = smooth ? 0 : 2;
        const h2: Point = cubic ? [ox + v[k], oy + v[k + 1]] : h1;
        const e: Point = [ox + v.at(-2)!, oy + v.at(-1)!], x0 = x, y0 = y;
        for (let s = 1; s <= 12; s++) {
          const t = s / 12, u = 1 - t;
          pts.push(cubic
            ? [u ** 3 * x0 + 3 * u * u * t * h1[0] + 3 * u * t * t * h2[0] + t ** 3 * e[0], u ** 3 * y0 + 3 * u * u * t * h1[1] + 3 * u * t * t * h2[1] + t ** 3 * e[1]]
            : [u * u * x0 + 2 * u * t * h1[0] + t * t * e[0], u * u * y0 + 2 * u * t * h1[1] + t * t * e[1]]);
        }
        [x, y] = e; [hx, hy] = cubic ? h2 : h1;
      }
      last = c;
    }
  }
  return subs;
}

/** Polygons covering a line of the given width, with round joins and caps. */
function outline({ pts, closed }: Sub, w: number): Point[][] {
  const out: Point[][] = [], r = w / 2, all = closed ? [...pts, pts[0]] : pts;
  for (const [x, y] of all) out.push(Array.from({ length: 12 }, (_, i): Point => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]));
  for (let i = 1; i < all.length; i++) {
    const [ax, ay] = all[i - 1], [bx, by] = all[i], l = Math.hypot(bx - ax, by - ay);
    if (!l) continue;
    const nx = (by - ay) / l * r, ny = (ax - bx) / l * r;
    out.push([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]]);
  }
  return out;
}

// ---------- polygons to coverage ----------

const SUB = 16; // samples per character, each way

interface Poly { rings: Point[][]; evenodd: boolean; erase: boolean }

function polygons(shapes: readonly Shape[]): Poly[] {
  return shapes.map(s => {
    const subs = flatten(s.d), m = s.matrix;
    const rings = s.stroke ? subs.flatMap(p => outline(p, s.stroke!)) : subs.map(p => p.pts);
    return {
      rings: m ? rings.map(r => r.map(([x, y]): Point => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]])) : rings,
      evenodd: !s.stroke && !!s.evenodd, erase: !!s.erase,
    };
  });
}

/** How much of each character cell the shapes fill (0–1), scaled to touch the grid's edges and centred. */
function coverage(polys: readonly Poly[], n: number): Float64Array | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of polys) if (!p.erase) for (const r of p.rings) for (const [x, y] of r) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const span = Math.max(x1 - x0, y1 - y0);
  if (!(span > 0) || !Number.isFinite(span)) return null;
  const S = n * SUB, k = S / span, ox = (S - (x1 - x0) * k) / 2 - x0 * k, oy = (S - (y1 - y0) * k) / 2 - y0 * k;
  const bits = new Uint8Array(S * S);
  for (const { rings, evenodd, erase } of polys) {
    const hits: [number, number][][] = Array.from({ length: S }, () => []);
    for (const ring of rings) for (let i = 0; i < ring.length; i++) {
      const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % ring.length];
      if (ay === by) continue;
      const dir = ay < by ? 1 : -1, tx = (dir > 0 ? ax : bx) * k + ox, ty = (dir > 0 ? ay : by) * k + oy, ex = (dir > 0 ? bx : ax) * k + ox, ey = (dir > 0 ? by : ay) * k + oy;
      for (let y = Math.max(0, Math.ceil(ty - 0.5)); y < S && y + 0.5 < ey; y++) hits[y].push([tx + (ex - tx) * (y + 0.5 - ty) / (ey - ty), dir]);
    }
    hits.forEach((row, y) => {
      row.sort((a, b) => a[0] - b[0]);
      for (let i = 0, w = 0; i + 1 < row.length; i++) {
        w += row[i][1];
        if (evenodd ? i % 2 : !w) continue;
        for (let x = Math.max(0, Math.ceil(row[i][0] - 0.5)); x < S && x + 0.5 < row[i + 1][0]; x++) bits[y * S + x] = erase ? 0 : 1;
      }
    });
  }
  const cov = new Float64Array(n * n);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (bits[y * S + x]) cov[Math.floor(y / SUB) * n + Math.floor(x / SUB)] += 1 / (SUB * SUB);
  return cov;
}

// ---------- coverage to characters ----------

const ramp = (ink: number) => RAMP[Math.min(RAMP.length - 1, Math.max(0, Math.floor(ink * RAMP.length)))];

/** Draw shapes in characters. Null when there's nothing to draw. */
export function trace(shapes: readonly Shape[], cut: Cut): string | null {
  const n = cut, cov = coverage(polygons(shapes), n);
  if (!cov) return null;
  const at = (c: number, r: number) => (c < 0 || r < 0 || c >= n || r >= n ? 0 : cov[r * n + c]);
  // A drawing made of thin lines would fall apart at the smallest cut, so it gets a lower bar.
  const some = [...cov].filter(v => v > 0.05).sort((a, b) => a - b), thin = some[some.length >> 1] < 0.5;
  const pick = (c: number, r: number): string => {
    const v = at(c, r);
    if (cut === 12) {
      const [lo, mid, hi] = thin ? [0.13, 0.2, 0.36] : [0.34, 0.55, 0.8];
      return v < lo ? ' ' : v < mid ? '+' : v < hi ? 'o' : '@';
    }
    if (cut === 16) return v < (thin ? 0.14 : 0.22) ? ' ' : ramp(v);
    if (v < 0.2) return ' ';
    const gx = at(c + 1, r - 1) + 2 * at(c + 1, r) + at(c + 1, r + 1) - at(c - 1, r - 1) - 2 * at(c - 1, r) - at(c - 1, r + 1);
    const gy = at(c - 1, r + 1) + 2 * at(c, r + 1) + at(c + 1, r + 1) - at(c - 1, r - 1) - 2 * at(c, r - 1) - at(c + 1, r - 1);
    if (v < 0.7 && Math.hypot(gx, gy) > 1.1) { // on an edge: a stroke that runs along it
      const a = (Math.atan2(gx, -gy) * 180 / Math.PI + 360) % 180;
      return a < 22.5 || a >= 157.5 ? '-' : a < 67.5 ? '\\' : a < 112.5 ? '|' : '/';
    }
    // Lit from the upper left, like the record player: denser toward the lower right.
    return ramp(v * (0.42 + 0.58 * (c / n * 0.45 + r / n * 0.55)) * 1.044);
  };
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => pick(c, r)).join('').trimEnd()).join('\n');
}
