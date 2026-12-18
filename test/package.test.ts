import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as Icons from '../src/react.ts';
import { glyphs } from '../src/generated/icons.ts';

const run = (...args: string[]) => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../src/cli.ts', import.meta.url)), ...args], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '', FORCE_COLOR: '' } });
  return { code: r.status, out: r.stdout, err: r.stderr };
};

test('react: size picks the drawing, tone the colour, title the label', () => {
  const html = (p: Icons.GlyphProps) => renderToStaticMarkup(createElement(Icons.Docker, p));
  assert.match(html({}), /width="24".*viewBox="0 0 240 240".*stroke="currentColor".*aria-hidden="true"/);
  assert.match(html({ size: 96, tone: 'dark', title: 'Docker' }), /viewBox="0 0 480 480".*stroke="#[0-9a-f]{6}".*role="img" aria-label="Docker"/);
  assert.match(html({ className: 'x', cut: 16 }), /viewBox="0 0 320 320".*class="x"/);
});

test('react: a component for every icon', () => {
  assert.equal(Object.keys(Icons).filter(k => k !== 'createGlyph').length, glyphs.length);
});

test('cli: prints, lists, and forgives spelling', () => {
  assert.equal(run('docker').out, run('Docker').out);
  assert.equal(run('argo cd').out, run('argo-cd').out);
  assert.doesNotMatch(run('docker').out, /\x1b/);
  assert.match(run('docker', '--svg').out, /^<svg /);
  const list = run('list').out;
  for (const g of glyphs) assert.ok(list.includes(g.id), g.id);
});

test('cli: says what went wrong', () => {
  assert.deepEqual([run('kube').code, /kubernetes/.test(run('kube').err)], [1, true]);
  assert.match(run('docker', '--cut', '13').err, /24, 16 or 12/);
  assert.equal(run('docker', '--nope').code, 1);
  assert.equal(run().code, 0);
});
