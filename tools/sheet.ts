// sheet.html: every icon at every cut, at real size, on both pages. For checking drawings by eye.
import { writeFileSync } from 'node:fs';
import { toSvg } from '../src/draw.ts';
import { glyphs } from '../src/generated/icons.ts';

const page = (t: 'dark' | 'light') => `<section class="${t}">${glyphs.map(g => `<figure>${[96, 48, 28, 20].map(size => `<span style="color:${size === 48 ? 'inherit' : g.color[t]}">${toSvg(g, { size })}</span>`).join('')}<figcaption>${g.id}</figcaption></figure>`).join('')}</section>`;
writeFileSync(new URL('../sheet.html', import.meta.url), `<!doctype html><meta charset="utf-8"><title>Grove Glyphs sheet</title><style>
body{margin:0;font:12px ui-monospace,monospace}section{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px 12px;padding:24px}
.dark{background:#151412;color:#c9c5bd}.light{background:#f8f7f4;color:#45423d}figure{margin:0;display:flex;flex-wrap:wrap;align-items:end;gap:10px}figcaption{width:100%}svg{display:block}</style>${page('dark')}${page('light')}`);
console.log('Open sheet.html.');
