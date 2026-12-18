import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { createGlyph } from '../src/create-glyph.ts';
import { CUTS, toSvg, toText, type Cut, type Glyph } from '../src/draw.ts';
import { glyphs } from '../src/generated/icons.ts';
import { trace } from '../src/trace.ts';
import { Drawing } from './Drawing.tsx';
import { shapesOf } from './svg-shapes.ts';
import { setTheme, useTheme } from './theme.ts';

const REPO = 'https://github.com/utkarshraj11/grove-glyphs';
const ICONS = new Map(glyphs.map(g => [g.id, createGlyph(g, g.id)]));
const GROUPS = [...new Set(glyphs.map(g => g.group))];
const pascal = (id: string) => id.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
const byHash = () => glyphs.find(g => `#${g.id}` === location.hash);
const FIRST = glyphs.find(g => g.id === 'docker') ?? glyphs[0];

type Tint = 'ink' | 'colour';
interface Format { label: string; hint: string; text: string }

/** Copies, and says so on the button that was pressed. */
function useCopy() {
  const [said, setSaid] = useState<{ label: string; ok: boolean } | null>(null);
  useEffect(() => { if (!said) return; const id = setTimeout(() => setSaid(null), 1600); return () => clearTimeout(id); }, [said]);
  const copy = useCallback(async ({ label, text }: Format) => {
    try { await navigator.clipboard.writeText(text); setSaid({ label, ok: true }); } catch { setSaid({ label, ok: false }); }
  }, []);
  return { copy, state: (label: string) => (said?.label !== label ? 'copy' : said.ok ? 'copied' : 'blocked'), said };
}

function Choice<T extends string | number>({ name, options, value, onPick }: { name: string; options: readonly (readonly [T, string])[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="choice" role="group" aria-label={name}>
      {options.map(([v, label]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)}>{label}</button>)}
    </div>
  );
}

export function App() {
  const theme = useTheme();
  const [glyph, setGlyph] = useState<Glyph>(() => byHash() ?? FIRST);
  const [cut, setCut] = useState<Cut>(24);
  const [tint, setTint] = useState<Tint>('ink');
  const [query, setQuery] = useState('');
  const [problem, setProblem] = useState('');
  const [dropping, setDropping] = useState(false);
  const [heroSeen, setHeroSeen] = useState(true), [picked, setPicked] = useState(false);
  const { copy, state, said } = useCopy();
  const hero = useRef<HTMLElement>(null), search = useRef<HTMLInputElement>(null);
  const own = glyph.group === '';

  const pick = (g: Glyph) => {
    setGlyph(g); setPicked(true);
    try { history.replaceState(null, '', `#${g.id}`); } catch { /* sandboxed */ }
  };

  useEffect(() => {
    const onHash = () => { const g = byHash(); if (g) setGlyph(g); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, textarea')) return;
      e.preventDefault();
      search.current?.focus();
    };
    addEventListener('hashchange', onHash);
    addEventListener('keydown', onKey);
    const seen = new IntersectionObserver(([e]) => setHeroSeen(e.isIntersecting), { rootMargin: '-80px 0px 0px' });
    if (hero.current) seen.observe(hero.current);
    return () => { removeEventListener('hashchange', onHash); removeEventListener('keydown', onKey); seen.disconnect(); };
  }, []);

  const formats = useMemo<Format[]>(() => {
    const svg = toSvg(glyph, { cut, title: glyph.title, color: tint === 'colour' ? glyph.color[theme] : undefined });
    const name = pascal(glyph.id);
    return [
      { label: 'SVG', hint: `${(svg.length / 1024).toFixed(1)} KB, ${tint === 'colour' ? glyph.color[theme] : 'text colour'}`, text: svg },
      { label: 'Plain text', hint: `${cut} × ${cut} characters`, text: toText(glyph, { cut }) },
      ...(__ON_NPM__ && !own ? [
        { label: 'React', hint: `<${name} size={48} />`, text: `import { ${name} } from 'grove-glyphs/react';\n\n<${name} size={48} />` },
        { label: 'Terminal', hint: `npx grove-glyphs ${glyph.id}`, text: `npx grove-glyphs ${glyph.id}` },
      ] : []),
    ];
  }, [glyph, cut, tint, theme, own]);

  const draw = async (file: File | undefined) => {
    if (!file) return;
    setProblem('');
    try {
      if (file.size > 2e6) throw new Error('That file is over 2 MB. Try a simpler version of the logo.');
      const shapes = shapesOf(await file.text()), art = {} as Record<Cut, string>;
      for (const c of CUTS) {
        const t = trace(shapes, c);
        if (!t?.trim()) throw new Error('There were no shapes to draw in that file. It needs to be an SVG made of paths, not text or an embedded picture.');
        art[c] = t;
      }
      setGlyph({ id: 'your-icon', title: file.name.replace(/\.svg$/i, '') || 'Your icon', group: '', note: 'Your icon, drawn just now', color: { dark: '#ffa449', light: '#a94a08' }, art });
      setPicked(true);
      hero.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    } catch (e) { setProblem((e as Error).message); }
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDropping(false); void draw(e.dataTransfer.files[0]); };

  const q = query.trim().toLowerCase();
  const found = glyphs.filter(g => !q || `${g.title} ${g.id} ${g.group} ${g.note ?? ''}`.toLowerCase().includes(q));
  const Small = useMemo(() => createGlyph(glyph, 'Chosen'), [glyph]);

  return (
    <div className="page">
      <header className="masthead">
        <a className="wordmark" href="https://utkarshraj11.github.io/" aria-label="Utkarsh Raj, home">UTK</a>
        <nav className="nav" aria-label="Site">
          <a href="#icons">icons</a>
          <a href="#yours">draw your own</a>
          <a href={REPO}>source</a>
          <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? 'light' : 'dark'}</button>
        </nav>
      </header>

      <main>
        <section className="hero" ref={hero} aria-label="Chosen icon">
          <Drawing glyph={glyph} cut={cut} color={glyph.color[theme]} />
          <div className="about">
            <h2>{glyph.title}</h2>
            <p>{glyph.note ?? glyph.group}</p>
            <Choice name="Characters across" value={cut} onPick={setCut} options={[[24, 'large'], [16, 'medium'], [12, 'small']]} />
            <div className="formats">
              {formats.map(f => (
                <button key={f.label} type="button" className="row" onClick={() => void copy(f)} aria-label={`Copy ${glyph.title} as ${f.label}`}>
                  <span className="row-label">{f.label}</span>
                  <span className="row-leader" aria-hidden="true" />
                  <span className="row-note">{f.hint}</span>
                  <span className="row-do">{state(f.label)}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
        <p className="sr-only" role="status">{said ? (said.ok ? `${said.label} copied` : 'Your browser blocked copying') : ''}</p>

        <section className="intro">
          <h1>Grove Glyphs</h1>
          <p>Icons for developer tools, drawn in characters. Each one is a real SVG and also plain text, so it works on a website, in a README and in a terminal.</p>
        </section>

        <section id="icons" aria-label="Icons">
          <div className="tools">
            <label className="search">
              <span className="sr-only">Search icons</span>
              <input ref={search} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${glyphs.length} icons`} autoComplete="off" spellCheck={false} />
            </label>
            <Choice name="Colour" value={tint} onPick={setTint} options={[['ink', 'ink'], ['colour', 'colour']]} />
          </div>
          <div data-tint={tint}>
            {GROUPS.map(name => {
              const items = found.filter(g => g.group === name);
              return items.length > 0 && (
                <section key={name} aria-label={name}>
                  <h3>{name}</h3>
                  <ul className="grid">
                    {items.map(g => {
                      const Icon = ICONS.get(g.id)!;
                      return (
                        <li key={g.id}>
                          <button type="button" className="cell" aria-pressed={g === glyph} onClick={() => pick(g)} style={{ color: g.color[theme] }}>
                            <Icon size={56} />
                            <span>{g.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
          {found.length === 0 && <p className="none">Nothing matches “{query.trim()}”. If you have its logo as an SVG, you can <a href="#yours">draw it yourself</a>.</p>}
        </section>

        <section id="yours" className="yours" data-dropping={dropping || undefined}
          onDragOver={e => { e.preventDefault(); setDropping(true); }} onDragLeave={() => setDropping(false)} onDrop={onDrop}>
          <div>
            <h2>Draw your own</h2>
            <p>Choose or drop an SVG and it’s redrawn in the same characters. The file stays in your browser.</p>
            <p className="problem" role="alert">{problem}</p>
          </div>
          <label className="file">
            Choose an SVG
            <input type="file" accept=".svg,image/svg+xml" onChange={e => { void draw(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </section>
      </main>

      <footer>
        <p>Code and the Concepts icons are MIT. Tool logos belong to their owners, who haven’t endorsed this; they’re redrawn here only to name the tool, and <a href={`${REPO}/blob/main/TRADEMARKS.md`}>come down if an owner asks</a>.</p>
      </footer>

      {picked && !heroSeen && (
        <div className="tray" role="group" aria-label={`Copy ${glyph.title}`}>
          <Small size={32} style={{ color: glyph.color[theme] }} />
          <span className="tray-name">{glyph.title}</span>
          {formats.slice(0, 2).map(f => <button key={f.label} type="button" onClick={() => void copy(f)} aria-label={`Copy as ${f.label}`}>{state(f.label) === 'copy' ? f.label : state(f.label)}</button>)}
        </div>
      )}
    </div>
  );
}
