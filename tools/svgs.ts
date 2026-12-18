// dist/svg/<id>-<cut>.svg for anyone who wants files. currentColor, so they take the text colour when inlined.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CUTS, toSvg } from '../src/draw.ts';
import { glyphs } from '../src/generated/icons.ts';

const out = new URL('../dist/svg/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const g of glyphs) for (const cut of CUTS) writeFileSync(new URL(`${g.id}-${cut}.svg`, out), toSvg(g, { cut, title: g.title }));
console.log(`${glyphs.length * CUTS.length} SVG files.`);
