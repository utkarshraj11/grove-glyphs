// A visitor's SVG file to the shapes trace() draws. Nothing from the file is
// ever put in the page: only its geometry is read.
import type { Shape } from '../src/trace.ts';

const SKIP = new Set(['defs', 'clippath', 'mask', 'symbol', 'pattern', 'lineargradient', 'radialgradient', 'title', 'desc', 'style', 'script', 'metadata', 'text', 'image', 'foreignobject']);
const WHITE = /^(#fff|#ffffff|white|rgb\(255, ?255, ?255\))$/i;
interface Look { fill: string; stroke: string; width: number; evenodd: boolean; matrix: DOMMatrix }

function pathOf(el: Element): string | null {
  const n = (a: string) => parseFloat(el.getAttribute(a) ?? '0') || 0;
  const oval = (x: number, y: number, rx: number, ry: number) => (rx > 0 && ry > 0 ? `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z` : null);
  switch (el.localName.toLowerCase()) {
    case 'path': return el.getAttribute('d');
    case 'circle': return oval(n('cx'), n('cy'), n('r'), n('r'));
    case 'ellipse': return oval(n('cx'), n('cy'), n('rx'), n('ry'));
    case 'line': return `M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`;
    case 'polyline': return `M${el.getAttribute('points') ?? ''}`;
    case 'polygon': return `M${el.getAttribute('points') ?? ''}z`;
    case 'rect': {
      const w = n('width'), h = n('height'), r = Math.min(n('rx') || n('ry'), w / 2, h / 2);
      if (!(w > 0 && h > 0)) return null;
      const a = (x: number, y: number) => (r ? `a${r} ${r} 0 0 1 ${x} ${y}` : '');
      return `M${n('x') + r} ${n('y')}h${w - 2 * r}${a(r, r)}v${h - 2 * r}${a(-r, r)}h${2 * r - w}${a(-r, -r)}v${2 * r - h}${a(r, -r)}z`;
    }
    default: return null;
  }
}

export function shapesOf(source: string): Shape[] {
  const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
  if (root.localName !== 'svg') return [];
  const out: Shape[] = [];
  const walk = (el: Element, up: Look) => {
    if (SKIP.has(el.localName.toLowerCase())) return;
    const css = (el as SVGElement).style, get = (a: string) => css?.getPropertyValue(a).trim() || el.getAttribute(a)?.trim();
    if (get('display') === 'none') return;
    const own = (el as SVGGraphicsElement).transform?.baseVal?.consolidate()?.matrix;
    const look: Look = {
      fill: get('fill') || up.fill, stroke: get('stroke') || up.stroke, width: parseFloat(get('stroke-width') ?? '') || up.width,
      evenodd: get('fill-rule') ? get('fill-rule') === 'evenodd' : up.evenodd, matrix: own ? up.matrix.multiply(DOMMatrix.fromMatrix(own)) : up.matrix,
    };
    const d = pathOf(el);
    if (d) {
      const { a, b, c, d: e, e: f, f: g } = look.matrix, matrix = [a, b, c, e, f, g] as const;
      if (look.fill !== 'none') out.push({ d, evenodd: look.evenodd, erase: WHITE.test(look.fill), matrix });
      if (look.stroke !== 'none') out.push({ d, stroke: look.width, erase: WHITE.test(look.stroke), matrix });
    }
    for (const k of el.children) walk(k, look);
  };
  walk(root, { fill: 'black', stroke: 'none', width: 1, evenodd: false, matrix: new DOMMatrix() });
  // White shapes cut holes in what's under them, unless white is all there is.
  return out.every(s => s.erase) ? out.map(s => ({ ...s, erase: false })) : out;
}
