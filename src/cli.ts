#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { CUTS, toSvg, toText, type Cut, type Glyph } from './draw.ts';
import { glyphs } from './generated/icons.ts';

const HELP = `Grove Glyphs: icons for developer tools, drawn in characters.

  grove-glyphs docker            print an icon
  grove-glyphs docker --cut 12   a smaller drawing (24, 16 or 12 characters across)
  grove-glyphs docker --svg      the same icon as SVG
  grove-glyphs list              everything in the set

  --tone dark|light   the icon's own colour, tuned for that background
                      (in a terminal: dark unless you say so; with --svg: the text colour)
  --plain             no colour
  --tight             no space between characters`;

function fail(message: string): never { console.error(message); process.exit(1); }

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const find = (name: string): Glyph | undefined => glyphs.find(g => key(g.id) === key(name) || key(g.title) === key(name));

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: { cut: { type: 'string' }, tone: { type: 'string' }, svg: { type: 'boolean' }, plain: { type: 'boolean' }, tight: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
} catch (e) { fail((e as Error).message); }
const { values: o, positionals } = args;
const name = positionals.join(' ');

if (o.help || !name) console.log(HELP);
else if (name === 'list') {
  for (const group of new Set(glyphs.map(g => g.group))) console.log(`${group}\n  ${glyphs.filter(g => g.group === group).map(g => g.id).join('  ')}\n`);
} else {
  const glyph = find(name);
  if (!glyph) {
    const near = glyphs.filter(g => key(g.title).includes(key(name)) || key(name).includes(key(g.id))).map(g => g.id);
    fail(`No icon called "${name}".${near.length ? ` Did you mean ${near.join(', ')}?` : ''} Run "grove-glyphs list" to see them all.`);
  }
  const cut = Number(o.cut ?? 24) as Cut, tone = o.tone as 'dark' | 'light' | undefined;
  if (!CUTS.includes(cut)) fail('--cut takes 24, 16 or 12.');
  if (tone && tone !== 'dark' && tone !== 'light') fail('--tone takes dark or light.');
  if (o.svg) console.log(toSvg(glyph, { cut, color: tone && glyph.color[tone], title: glyph.title }));
  else {
    const text = toText(glyph, { cut, tight: o.tight }), c = glyph.color[tone ?? 'dark'];
    const colour = !o.plain && !process.env.NO_COLOR && (process.stdout.isTTY || process.env.FORCE_COLOR);
    const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    console.log(colour ? text.split('\n').map(l => `\x1b[38;2;${r};${g};${b}m${l}\x1b[0m`).join('\n') : text);
  }
}
