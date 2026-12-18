import { useEffect, useMemo, useState } from 'react';
import { toPaths, type Cut, type Glyph } from '../src/draw.ts';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Characters settling out of noise, top to bottom, the way the portfolio's record player arrives. */
const settle = (art: string, at: number, tick: number) => art.split('\n').map((row, y, all) => [...row].map((ch, x) => {
  const due = 0.65 * hash(x, y) + 0.35 * (y / all.length);
  return ch === ' ' || at < due - 0.2 ? ' ' : at < due ? '.:+*'[Math.floor(hash(x + tick, y) * 4)] : ch;
}).join('')).join('\n');

/** The chosen icon, large. Resolves from noise whenever it changes. */
export function Drawing({ glyph, cut, color }: { glyph: Glyph; cut: Cut; color: string }) {
  const art = glyph.art[cut], [{ of, at }, setReveal] = useState({ of: art, at: 1 });
  useEffect(() => {
    if (still.matches) { setReveal({ of: art, at: 1 }); return; }
    let tick = 0;
    setReveal({ of: art, at: 0 });
    const id = setInterval(() => {
      const next = ++tick * 0.08;
      setReveal({ of: art, at: Math.min(1, next) });
      if (next >= 1) clearInterval(id);
    }, 42);
    return () => clearInterval(id);
  }, [art]);
  const now = of === art ? at : 0;
  const p = useMemo(() => toPaths(now >= 1 || still.matches ? art : settle(art, now, Math.round(now * 100)), cut), [art, cut, now]);
  return (
    <svg className="drawing" viewBox={p.box} role="img" aria-label={`${glyph.title}, drawn in characters`} style={{ color }}>
      <path strokeWidth={p.lineWidth} d={p.lines} />
      <path strokeWidth={p.dotWidth} d={p.dots} />
    </svg>
  );
}
