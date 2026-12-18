// icons/*.txt -> src/generated/{icons,react}.ts, which the package and the site import.
import { mkdirSync, writeFileSync } from 'node:fs';
import { camel, forDark, forLight, pascal } from './names.ts';
import { readAll } from './icon-file.ts';
import { ORIGINALS } from './originals.ts';
import { SOURCES } from './sources.ts';

// In the order they're listed, then anything added straight to icons/.
const order = [...SOURCES.map(s => s.id), ...ORIGINALS.map(o => o.id)];
const rank = (id: string) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
const icons = readAll().sort((a, b) => rank(a.id) - rank(b.id));
const out = new URL('../src/generated/', import.meta.url);
mkdirSync(out, { recursive: true });

writeFileSync(new URL('icons.ts', out), `// Written by tools/gen.ts from icons/*.txt. Don't edit.
import type { Glyph } from '../draw.ts';

${icons.map(i => `export const ${camel(i.id)}: Glyph = ${JSON.stringify({ id: i.id, title: i.title, group: i.group, note: i.note, color: { dark: forDark(i.color), light: forLight(i.color) }, art: i.art })};`).join('\n')}

/** Every icon, in catalogue order. */
export const glyphs: readonly Glyph[] = [${icons.map(i => camel(i.id)).join(', ')}];
`);
writeFileSync(new URL('react.ts', out), `// Written by tools/gen.ts from icons/*.txt. Don't edit.
import { createGlyph } from '../create-glyph.ts';
import * as g from './icons.ts';

${icons.map(i => `export const ${pascal(i.id)} = /*#__PURE__*/ createGlyph(g.${camel(i.id)}, '${pascal(i.id)}');`).join('\n')}
`);

const tools = icons.filter(i => i.source);
writeFileSync(new URL('../TRADEMARKS.md', import.meta.url), `# Logos and trademarks

Grove Glyphs is unofficial. The logos below belong to their owners, who haven't endorsed this project. They're redrawn here only so you can name the tool you're talking about; using one doesn't give you any right to the trademark. Check the owner's brand rules before using a logo, particularly in anything commercial: some owners, including GitHub and Docker, ask that their logo not be altered at all.

**Own one of these and want it changed or removed?** [Open an issue](https://github.com/utkarshraj11/grove-glyphs/issues) and it will be.

Shapes were traced from [Simple Icons](https://simpleicons.org) (CC0) and [Devicon](https://devicon.dev) (MIT, © 2015 konpa). Where the logo itself has a copyright licence, that licence applies to the drawing here too.

| Logo | Traced from | Logo's licence | Brand rules |
|---|---|---|---|
${tools.map(i => `| ${i.title} | ${i.source} | ${i.license ?? '–'} | ${i.guidelines ? `[link](${i.guidelines})` : '–'} |`).join('\n')}

Credits those licences ask for: the Git logo is by Jason Long ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), and the Jenkins logo is by the [Jenkins project](https://www.jenkins.io/artwork/) ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)). Both are redrawn in characters here; the Jenkins drawing stays under CC BY-SA 3.0.
`);
console.log(`${icons.length} icons: ${tools.length} tools, ${icons.length - tools.length} originals.`);
