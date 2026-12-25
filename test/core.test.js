import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { best, headline, money, monthly, shop, tidy } from '../src/core.js';
const m = (o) => ({ id: 'a', in: 1e-6, out: 5e-6, read: 1e-7, room: 1e5, score: 50, open: false, sees: false, ...o });
const job = { perDay: 1000, input: 1000, output: 200, repeat: 0.5, least: 0, sees: false, open: false };

test('adds up one bill by hand', () => {
  // 500 fresh at $1, 500 repeated at $0.10 and 200 written at $5, all per million.
  const each = (500 * 1 + 500 * 0.1 + 200 * 5) / 1e6;
  assert.ok(Math.abs(monthly(m(), job) - each * 1000 * (365 / 12)) < 1e-9);
});
test('charges full price when a model has no cache price', () => assert.ok(Math.abs(monthly(m({ read: null }), job) - ((1000 + 1000) / 1e6) * 1000 * (365 / 12)) < 1e-9));
test('leaves out what does not fit', () => {
  const l = shop([m(), m({ id: 'small', room: 500 }), m({ id: 'weak', score: 10 }), m({ id: 'unknown', score: null })], { ...job, least: 20 });
  assert.deepEqual(l.map((x) => x.id), ['a']);
});
test('keeps only the models nothing else beats', () => assert.deepEqual(best([{ id: 1, score: 30 }, { id: 2, score: 25 }, { id: 3, score: 40 }]).map((x) => x.id), [1, 3]));
test('skips free, batch and routed listings', () => {
  const r = (id, p = '0.000001') => ({ id, name: 'X: Y', pricing: { prompt: p, completion: p }, architecture: { output_modalities: ['text'] } });
  assert.deepEqual(tidy([r('a/b'), r('a/b:batch'), r('a/c', '0'), r('auto', '-1')]).map((x) => x.id), ['a/b']);
});
test('writes money the way people read it', () => { assert.equal(money(0.456), '$0.46'); assert.equal(money(5147.6), '$5,148'); assert.equal(money(2340000), '$2.3 million'); });
test('the saved prices give a real spread', () => {
  const { models } = JSON.parse(readFileSync(new URL('../data/prices.json', import.meta.url)));
  const l = shop(models, { perDay: 10000, input: 1500, output: 300, repeat: 0.6, least: 0, sees: false, open: false });
  assert.ok(l.length > 30 && l.at(-1).cost / l[0].cost > 50);
  assert.match(headline(l), /^The same job costs \$/);
});
