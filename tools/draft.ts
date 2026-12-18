// Trace logos and originals into icons/*.txt. Files that exist are left alone,
// since they may have been corrected by hand; name ids to redraw just those.
//   pnpm draft            draw whatever is missing
//   pnpm draft java bash  redraw these, replacing their files
import { existsSync, writeFileSync } from 'node:fs';
import { CUTS, type Cut } from '../src/draw.ts';
import { trace, type Shape } from '../src/trace.ts';
import { DIR, write, type IconFile } from './icon-file.ts';
import { ORIGINALS } from './originals.ts';
import { load, SOURCES } from './sources.ts';

const asked = new Set(process.argv.slice(2));
const jobs: (() => Omit<IconFile, 'art'> & { shapes: Shape[] })[] = [], ids: string[] = [];
for (const s of SOURCES) { ids.push(s.id); jobs.push(() => ({ ...load(s), id: s.id, title: s.title, group: s.group })); }
for (const o of ORIGINALS) { ids.push(o.id); jobs.push(() => ({ ...o, group: 'Concepts' })); }
for (const a of asked) if (!ids.includes(a)) { console.error(`Nothing to draw "${a}" from: add it to tools/sources.ts or tools/originals.ts.`); process.exit(1); }

let n = 0;
ids.forEach((id, i) => {
  const file = new URL(`${id}.txt`, DIR);
  if (asked.size ? !asked.has(id) : existsSync(file)) return;
  const { shapes, ...icon } = jobs[i]();
  const art = Object.fromEntries(CUTS.map(c => [c, trace(shapes, c) ?? ''])) as Record<Cut, string>;
  writeFileSync(file, write({ ...icon, art }));
  n++;
});
console.log(`${n} drawn, ${ids.length - n} left as they were.`);
