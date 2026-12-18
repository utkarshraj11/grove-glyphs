import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHARACTERS } from '../src/characters.ts';
import { CUTS, cutFor, toPaths, toSvg, toText } from '../src/draw.ts';
import { docker, glyphs } from '../src/generated/icons.ts';
import { DIR, parse, readAll, write } from '../tools/icon-file.ts';
import { camel, contrast, forDark, forLight } from '../tools/names.ts';
import { SOURCES } from '../tools/sources.ts';

test('every icon has all three cuts, and each one reaches the edge of its grid', () => {
  for (const g of glyphs) for (const cut of CUTS) {
    const rows = g.art[cut].split('\n');
    assert.equal(rows.length, cut, `${g.id} ${cut}`);
    const wide = Math.max(...rows.map(r => r.length)) - Math.min(...rows.filter(Boolean).map(r => r.search(/\S/)));
    const tall = rows.filter(Boolean).length;
    assert.ok(Math.max(wide, tall) >= cut - 2, `${g.id} ${cut} is only ${wide} by ${tall}`);
  }
});

test('every tool in the catalogue has been drawn, and ids make distinct names', () => {
  const ids = new Set(glyphs.map(g => g.id));
  for (const s of SOURCES) assert.ok(ids.has(s.id), s.id);
  assert.equal(new Set(glyphs.map(g => camel(g.id))).size, glyphs.length);
});

test('logos say where they came from; originals say what they show', () => {
  for (const i of readAll()) assert.ok(i.group === 'Concepts' ? i.note && !i.source : i.source, i.id);
});

test('colours stay readable on the page they are for', () => {
  for (const g of glyphs) {
    assert.ok(contrast(g.color.dark, '#151412') >= 4.5, `${g.id} on dark`);
    assert.ok(contrast(g.color.light, '#f8f7f4') >= 4.5, `${g.id} on light`);
  }
  assert.equal(forDark('#181717'), '#efede8');
  assert.equal(forLight('#000000'), '#1c1b19');
});

test('every character draws something, and paths carry only numbers and commands', () => {
  for (const c of CHARACTERS) { const p = toPaths(c, 12); assert.ok(p.lines || p.dots, c); }
  for (const g of glyphs) for (const cut of CUTS) { const p = toPaths(g.art[cut], cut); assert.match(p.lines + p.dots, /^[Mmhvlaz\d .-]+$/, g.id); }
});

test('the size picks the drawing', () => {
  assert.deepEqual([16, 24, 36, 37, 48, 68, 69, 200].map(cutFor), [12, 12, 12, 16, 16, 16, 24, 24]);
});

test('svg: titled icons are announced, untitled ones hidden, and text is escaped', () => {
  assert.match(toSvg(docker, { title: 'A & "B"' }), /role="img"><title>A &amp; &quot;B&quot;<\/title>/);
  assert.match(toSvg(docker, { size: 24 }), /width="24" height="24" viewBox="0 0 240 240".*aria-hidden="true"/);
});

test('text: spaced out to keep its shape, with no blank rows around it', () => {
  const wide = toText(docker), tight = toText(docker, { tight: true });
  assert.equal(wide.split('\n').length, tight.split('\n').length);
  assert.equal(wide.replace(/ /g, ''), tight.replace(/ /g, ''));
  assert.ok(wide.split('\n')[0].trim() && wide.split('\n').at(-1)!.trim());
});

test('icon files: reading and writing round-trips', () => {
  for (const g of glyphs) { const text = readFileSync(new URL(`${g.id}.txt`, DIR), 'utf8'), i = parse(g.id, text); assert.deepEqual(parse(g.id, write(i)), i); }
});

test('icon files: mistakes are named', () => {
  const good = write(readAll()[0]);
  assert.throws(() => parse('x', good.replace(/@/, '&')), /"&" isn't one of/);
  assert.throws(() => parse('x', good.replace('title', 'titel')), /unknown key "titel"/);
  assert.throws(() => parse('x', good.replace(/== 12 ==[^]*/, '')), /no drawing for cut 12/);
  assert.throws(() => parse('x', good.replace('== 12 ==\n', `== 12 ==\n${'@'.repeat(13)}\n`)), /cut 12/);
});
