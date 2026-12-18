import { createElement, forwardRef, useMemo, type SVGProps } from 'react';
import { cutFor, toPaths, type Cut, type Glyph } from './draw.ts';

export interface GlyphProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  /** Width and height in px. Picks the drawing too, unless `cut` is given. */
  size?: number;
  /** Which drawing to use: 12, 16 or 24 characters across. */
  cut?: Cut;
  /** Use the tool's own colour, tuned for a dark or a light page. Otherwise the icon takes the text colour. */
  tone?: 'dark' | 'light';
  /** Read aloud by screen readers. Without it the icon is treated as decoration. */
  title?: string;
}

export function createGlyph(glyph: Glyph, name: string) {
  const Icon = forwardRef<SVGSVGElement, GlyphProps>(function Icon({ size = 24, cut = cutFor(size), tone, title, ...rest }, ref) {
    const p = useMemo(() => toPaths(glyph.art[cut], cut), [cut]);
    return createElement('svg', {
      xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: p.box, fill: 'none',
      stroke: tone ? glyph.color[tone] : 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
      ...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true }), ...rest, ref,
    },
    p.lines && createElement('path', { strokeWidth: p.lineWidth, d: p.lines }),
    p.dots && createElement('path', { strokeWidth: p.dotWidth, d: p.dots }));
  });
  Icon.displayName = name;
  return Icon;
}
