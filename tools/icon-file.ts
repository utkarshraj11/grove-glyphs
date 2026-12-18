// icons/<id>.txt: a few "key: value" lines, then the drawing at each cut under
// a "== 24 ==" heading. "=" isn't one of the thirteen characters, so a heading
// can't be mistaken for art.
import { readFileSync, readdirSync } from 'node:fs';
import { CHARACTERS } from '../src/characters.ts';
import { CUTS, type Cut } from '../src/draw.ts';

export const DIR = new URL('../icons/', import.meta.url);

export interface IconFile {
  id: string; title: string; group: string; color: string;
  note?: string; source?: string; guidelines?: string; license?: string;
  art: Record<Cut, string>;
}
const KEYS = ['title', 'group', 'color', 'note', 'source', 'guidelines', 'license'] as const;

export function write(i: IconFile): string {
  const head = KEYS.filter(k => i[k]).map(k => `${k}: ${i[k]}`).join('\n');
  return `${head}\n${CUTS.map(c => `\n== ${c} ==\n${i.art[c]}\n`).join('')}`;
}

export function parse(id: string, text: string): IconFile {
  const fail = (why: string): never => { throw new Error(`icons/${id}.txt: ${why}`); };
  const [head, ...parts] = text.replace(/\r/g, '').split(/^== (\d+) ==\n/m);
  const meta: Record<string, string> = {};
  for (const l of head.trim().split('\n')) {
    const m = l.match(/^(\w+): (.+)$/) ?? fail(`can't read "${l}"`);
    if (!(KEYS as readonly string[]).includes(m[1])) fail(`unknown key "${m[1]}"`);
    meta[m[1]] = m[2];
  }
  for (const k of ['title', 'group', 'color']) if (!meta[k]) fail(`needs a ${k}`);
  if (!/^#[0-9a-f]{6}$/i.test(meta.color)) fail(`color should look like #2496ed, not "${meta.color}"`);
  const art = {} as Record<Cut, string>;
  for (let k = 0; k < parts.length; k += 2) {
    const cut = +parts[k] as Cut, rows = parts[k + 1].split('\n').map(r => r.trimEnd());
    if (!CUTS.includes(cut)) fail(`no such cut: ${cut}`);
    while (rows.length > cut && !rows.at(-1)) rows.pop();
    while (rows.length < cut) rows.push('');
    if (rows.length > cut) fail(`cut ${cut} has ${rows.length} rows`);
    rows.forEach((r, y) => {
      if (r.length > cut) fail(`cut ${cut}, row ${y + 1} is ${r.length} characters wide`);
      for (const c of r) if (c !== ' ' && !CHARACTERS.includes(c)) fail(`cut ${cut}, row ${y + 1}: "${c}" isn't one of ${CHARACTERS.join(' ')}`);
    });
    if (!rows.some(Boolean)) fail(`cut ${cut} is empty`);
    art[cut] = rows.join('\n');
  }
  for (const c of CUTS) if (!art[c]) fail(`no drawing for cut ${c}`);
  return { id, ...meta, art } as IconFile;
}

export const readAll = (): IconFile[] =>
  readdirSync(DIR).filter(f => f.endsWith('.txt')).sort().map(f => parse(f.slice(0, -4), readFileSync(new URL(f, DIR), 'utf8')));
