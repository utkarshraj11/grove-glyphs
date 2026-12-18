// Originals for ideas that have no logo, drawn from the portfolio's own objects:
// records, notes, crates and oranges. 24-unit grid, plain SVG paths.
import type { Shape } from '../src/trace.ts';

export interface Original { id: string; title: string; note: string; color: string; shapes: Shape[] }

const disc = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const fill = (...d: string[]): Shape => ({ d: d.join('') });
const cut = (...d: string[]): Shape => ({ d: d.join(''), erase: true });
const line = (stroke: number, ...d: string[]): Shape => ({ d: d.join(''), stroke });

const ring = (x: number, y: number, outer: number, inner: number) => [fill(disc(x, y, outer)), cut(disc(x, y, inner))];
const record = (y: number) => `M0 ${y}a12 2.6 0 0 1 24 0v2.2a12 2.6 0 0 1-24 0z`;
const segment = (i: number, n: number) => {
  const a = (i * 360) / n, p = (deg: number, r: number) => `${(12 + r * Math.cos(deg * Math.PI / 180)).toFixed(2)} ${(12 + r * Math.sin(deg * Math.PI / 180)).toFixed(2)}`;
  return `M${p(a + 30, 2.6)}L${p(a + 9, 8.4)}A8.4 8.4 0 0 1 ${p(a + 51, 8.4)}Z`;
};

export const ORIGINALS: readonly Original[] = [
  { id: 'database', title: 'Database', note: 'A stack of records', color: '#b87a4b', shapes: [fill(record(2.6)), fill(record(11)), fill(record(19.2))] },
  { id: 'sql', title: 'SQL', note: 'A crate label, in rows and columns', color: '#b0814f',
    shapes: [fill(box(0, 1, 24, 22)), cut(box(1.8, 8, 5.6, 5.4), box(9.2, 8, 13, 5.4), box(1.8, 15.6, 5.6, 5.4), box(9.2, 15.6, 13, 5.4))] },
  { id: 'cache', title: 'Cache', note: 'A crate within reach', color: '#e0701a',
    shapes: [fill(box(0, 8, 24, 3.6), box(0, 14, 24, 3.6), box(0, 20, 24, 3.6)), fill(disc(4.4, 3.4, 3.4)), fill(disc(12, 3.4, 3.4)), fill(disc(19.6, 3.4, 3.4))] },
  { id: 'message-queue', title: 'Message queue', note: 'Notes in order on a line', color: '#f2c46d',
    shapes: [fill(box(0, 20.2, 24, 1.8)), fill(disc(3.6, 15, 3.6)), fill(disc(12, 15, 3.6)), fill(disc(20.4, 15, 3.6)), fill(box(5.4, 3, 1.8, 12)), fill(box(13.8, 3, 1.8, 12)), fill(box(22.2, 3, 1.8, 12)), fill(box(5.4, 3, 18.6, 2.6))] },
  { id: 'event-driven', title: 'Event-driven', note: 'The needle drops, the music starts', color: '#79d3dc',
    shapes: [...ring(9.6, 14.4, 9.6, 2.2), cut(disc(24, 0, 2)), { d: 'M21.8 2.2 12.6 10.6', stroke: 6, erase: true }, line(2.2, 'M21.6 2.4 13.4 9.8'), fill(disc(21.4, 2.6, 2.6)), line(3.6, 'M13.4 9.8 12.4 10.8')] },
  { id: 'microservices', title: 'Microservices', note: 'One orange, many segments', color: '#ffa449',
    shapes: [...ring(12, 12, 12, 10.2), fill([0, 1, 2, 3, 4, 5].map(i => segment(i, 6)).join(''))] },
  { id: 'distributed-systems', title: 'Distributed systems', note: 'A grove, not one big tree', color: '#86a873',
    shapes: [fill(disc(3.6, 9.2, 3.6)), fill(disc(20.4, 9.2, 3.6)), fill(disc(12, 4.2, 4.2)), fill(box(2.8, 12, 1.8, 10)), fill(box(19.4, 12, 1.8, 10)), fill(box(11.1, 8, 1.8, 14)), fill(box(0, 21.8, 24, 2.2))] },
  { id: 'rest-api', title: 'REST API', note: 'A plug that fits any player', color: '#c8cedc',
    shapes: [fill('M12 0l2.2 3v2.4h-4.4V3z'), fill(box(9.8, 6.4, 4.4, 2)), fill(box(9.8, 9.4, 4.4, 2.6)), fill(box(6.4, 12, 11.2, 8.4)), cut(box(8.6, 15, 6.8, 1.1), box(8.6, 17.4, 6.8, 1.1)), fill(box(10.6, 20.4, 2.8, 3.6))] },
  { id: 'branching', title: 'Branching', note: 'A citrus sprig', color: '#86a873',
    shapes: [line(2.4, 'M12 23V6', 'M12 14.5 5 9', 'M12 18 19 12.6'), fill(disc(12, 3.8, 3.8)), fill(disc(3.8, 7, 3.8)), fill(disc(20.2, 11.4, 3.8))] },
  { id: 'ci-cd', title: 'CI/CD', note: 'A record going round', color: '#c8cedc',
    shapes: [...ring(12, 12, 12, 9.6), fill(disc(12, 12, 7.4)), cut(disc(12, 12, 4.2)), fill(disc(12, 12, 1.7))] },
  { id: 'gitops', title: 'GitOps', note: 'The sprig runs the record', color: '#b4d19c',
    shapes: [...ring(12, 12, 12, 10), line(1.9, 'M12 19.6V7', 'M12 15.6 16 12'), fill(disc(12, 6.6, 2.6)), fill(disc(16.6, 11.4, 2.5))] },
  { id: 'system-design', title: 'System design', note: 'A shelf with a place for every record', color: '#bd8a55',
    shapes: [fill(box(0, 0, 24, 24)), cut(box(2, 2, 9, 9), box(13, 2, 9, 9), box(2, 13, 9, 9), box(13, 13, 9, 9)),
      fill(box(3.8, 4, 2, 7), box(7.4, 4, 2, 7)), fill(disc(17.5, 6.5, 2.7)), fill(disc(6.5, 17.5, 2.7)), fill(box(14.8, 15, 2, 7), box(18.4, 15, 2, 7))] },
  { id: 'oop', title: 'Object-oriented', note: 'One outline, many oranges', color: '#ffa449',
    shapes: [...ring(7, 7, 7, 5.2), fill(disc(18.4, 5.6, 4.4)), fill(disc(5.6, 18.4, 4.4)), fill(disc(17.4, 17.4, 6))] },
  { id: 'data-structures', title: 'Data structures', note: 'A tree with fruit at every node', color: '#b4d19c',
    shapes: [line(1.6, 'M12 4 5 12.4', 'M12 4l7 8.4', 'M5 12.4 2 21', 'M5 12.4l3.4 8.6', 'M19 12.4l-3.4 8.6', 'M19 12.4l3 8.6'), fill(disc(12, 3.6, 3.6)), fill(disc(5, 12.2, 2.8)), fill(disc(19, 12.2, 2.8)), ...[1.9, 8.6, 15.4, 22.1].map(x => fill(disc(x, 22, 2)))] },
];
