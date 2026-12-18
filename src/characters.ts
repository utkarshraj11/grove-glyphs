// The thirteen characters every icon is made of, drawn as strokes on a 20-unit
// cell. Nine carry shading, light to dense; four carry outlines.

/** Light to dense. */
export const RAMP = ['.', ':', '+', '*', 'x', 'o', '%', '#', '@'] as const;
/** Outline strokes. */
export const EDGES = ['/', '\\', '|', '-'] as const;
export const CHARACTERS: readonly string[] = [...RAMP, ...EDGES];

export const CELL = 20;

/** A stroke: where it starts in the cell, its relative path, and where that leaves the pen. */
type Stroke = readonly [x: number, y: number, d: string, ex: number, ey: number];

const dot = (x: number, y: number): Stroke => [x, y, 'h0', x, y];
const line = (x: number, y: number, dx: number, dy: number): Stroke =>
  [x, y, dy === 0 ? `h${dx}` : dx === 0 ? `v${dy}` : `l${dx} ${dy}`, x + dx, y + dy];
/** A circle as one arc that stops a hair short and closes itself: half the length of two arcs. */
const ring = (r: number): Stroke => [10, 10 - r, `a${r} ${r} 0 1 0 .1 0z`, 10, 10 - r];

export const STROKES: Readonly<Record<string, readonly Stroke[]>> = {
  '.': [dot(10, 10)],
  ':': [dot(10, 6), dot(10, 14)],
  '+': [line(10, 5, 0, 10), line(5, 10, 10, 0)],
  '*': [line(10, 4, 0, 12), line(5, 7, 10, 6), line(15, 7, -10, 6)],
  x: [line(5, 5, 10, 10), line(15, 5, -10, 10)],
  o: [ring(6)],
  '%': [line(15, 3, -10, 14), dot(6, 5), dot(14, 15)],
  '#': [line(7, 3, 0, 14), line(13, 3, 0, 14), line(3, 7, 14, 0), line(3, 13, 14, 0)],
  '@': [ring(7), ring(2)],
  '/': [line(17, 2, -14, 16)],
  '\\': [line(3, 2, 14, 16)],
  '|': [line(10, 1, 0, 18)],
  '-': [line(1, 10, 18, 0)],
};
