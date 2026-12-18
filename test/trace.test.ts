import assert from 'node:assert/strict';
import { test } from 'node:test';
import { flatten, trace } from '../src/trace.ts';

const square = { d: 'M0 0h10v10H0z' };
const count = (s: string | null) => [...(s ?? '')].filter(c => c.trim()).length;

test('a solid square fills the small grid with the densest character', () => {
  assert.equal(trace([square], 12), Array(12).fill('@'.repeat(12)).join('\n'));
});

test('the large cut is lit from the upper left', () => {
  const rows = trace([square], 24)!.split('\n'), dense = '.:+*xo%#@';
  assert.ok(dense.indexOf(rows[1][1]) < dense.indexOf(rows[22][22]));
});

test('holes: opposite winding, evenodd and erase all cut through', () => {
  const inner = 'M3 3v4h4v-4z', same = 'M3 3h4v4h-4z';
  for (const shapes of [[{ d: square.d + inner }], [{ d: square.d + same, evenodd: true }], [square, { d: same, erase: true }]]) {
    assert.equal(trace(shapes, 12)!.split('\n')[6][6], ' ');
  }
  assert.equal(trace([{ d: square.d + same }], 12)!.split('\n')[6][6], '@'); // same winding, nonzero: still solid
});

test('lines are drawn at their stroke width', () => {
  const thin = count(trace([{ d: 'M0 0L10 10', stroke: 1 }], 24)), thick = count(trace([{ d: 'M0 0L10 10', stroke: 4 }], 24));
  assert.ok(thin > 0 && thick > thin);
});

test('arc flags may be packed against the next number', () => {
  const end = (d: string) => flatten(d)[0].pts.at(-1)!.map(v => +v.toFixed(3) + 0);
  assert.deepEqual(end('M0 0a5 5 0 0110 0'), [10, 0]);
  assert.deepEqual(end('M0 0a5 5 0 1 1 .5.5'), [0.5, 0.5]);
});

test('an arc really is round', () => {
  for (const [x, y] of flatten('M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0z')[0].pts) assert.ok(Math.abs(Math.hypot(x, y) - 5) < 0.01);
});

test('after z, a relative move starts from where the subpath began', () => {
  assert.deepEqual(flatten('M2 2h4v4zm1 1h1')[1].pts[0], [3, 3]);
});

test('smooth curves mirror the last handle only after a curve of the same kind', () => {
  const mid = (d: string) => flatten(d)[0].pts;
  assert.notDeepEqual(mid('M0 0C0 5 5 5 5 0S10-5 10 0').slice(-6), mid('M0 0L5 0S10-5 10 0').slice(-6));
});

test('nothing to draw is null, not a blank', () => {
  assert.equal(trace([], 24), null);
  assert.equal(trace([{ d: '' }], 24), null);
  assert.equal(trace([{ d: 'M5 5z' }], 24), null);
});
