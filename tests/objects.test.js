import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pick, omit, getPath, setPath, deepMerge, deepEqual, isEmpty, mapValues,
  flattenObject, compactObject,
} from '../src/objects.js';

test('pick keeps listed own keys only', () => {
  assert.deepEqual(pick({ id: 1, name: 'Ali', password: 'x' }, ['id', 'name']), { id: 1, name: 'Ali' });
  assert.deepEqual(pick({ a: 1 }, ['a', 'missing']), { a: 1 });
});

test('omit drops listed keys', () => {
  assert.deepEqual(omit({ id: 1, password: 'x' }, ['password']), { id: 1 });
});

test('getPath reads nested values and falls back', () => {
  const data = { user: { city: 'Karachi', zero: 0 }, items: [{ price: 450 }] };
  assert.equal(getPath(data, 'user.city'), 'Karachi');
  assert.equal(getPath(data, 'items.0.price'), 450);
  assert.equal(getPath(data, ['items', 0, 'price']), 450);
  assert.equal(getPath(data, 'user.zero', 5), 0);
  assert.equal(getPath(data, 'user.street.name', 'none'), 'none');
  assert.equal(getPath(null, 'a', 'none'), 'none');
});

test('setPath creates objects and arrays and blocks pollution', () => {
  assert.deepEqual(setPath({}, 'user.address.city', 'Lahore'), { user: { address: { city: 'Lahore' } } });
  assert.deepEqual(setPath({}, 'tags.0', 'new'), { tags: ['new'] });
  const obj = { a: { b: 1 } };
  assert.equal(setPath(obj, 'a.c', 2), obj);
  assert.deepEqual(obj, { a: { b: 1, c: 2 } });
  assert.throws(() => setPath({}, '__proto__.polluted', true), /Unsafe/);
  assert.equal({}.polluted, undefined);
});

test('deepMerge merges plain objects and replaces arrays', () => {
  const base = { a: { x: 1, y: 2 }, list: [1] };
  const merged = deepMerge(base, { a: { y: 3 }, list: [2] }, { b: true });
  assert.deepEqual(merged, { a: { x: 1, y: 3 }, list: [2], b: true });
  assert.deepEqual(base, { a: { x: 1, y: 2 }, list: [1] });
  const evil = JSON.parse('{"__proto__": {"polluted": true}}');
  deepMerge({}, evil);
  assert.equal({}.polluted, undefined);
});

test('deepEqual handles nested data, dates, maps and sets', () => {
  assert.equal(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assert.equal(deepEqual({ a: 1 }, { a: '1' }), false);
  assert.equal(deepEqual([1, 2], { 0: 1, 1: 2 }), false);
  assert.equal(deepEqual(new Date(5), new Date(5)), true);
  assert.equal(deepEqual(new Map([['a', { x: 1 }]]), new Map([['a', { x: 1 }]])), true);
  assert.equal(deepEqual(new Set([1, 2]), new Set([2, 1])), true);
  assert.equal(deepEqual(new Set([1, 2]), new Set([1, 3])), false);
  assert.equal(deepEqual(NaN, NaN), true);
  assert.equal(deepEqual({ a: undefined }, { b: undefined }), false);
});

test('isEmpty', () => {
  for (const v of [null, undefined, '', [], {}, new Map(), new Set()]) assert.equal(isEmpty(v), true);
  for (const v of [0, false, ' ', [0], { a: 1 }, new Set([1])]) assert.equal(isEmpty(v), false);
});

test('mapValues passes value and key', () => {
  assert.deepEqual(mapValues({ a: 1, b: 2 }, (v, k) => `${k}${v}`), { a: 'a1', b: 'b2' });
});

test('flattenObject uses dotted keys and keeps arrays and dates', () => {
  const d = new Date(0);
  assert.deepEqual(flattenObject({ a: { b: 1, c: { d: 2 } }, e: [1, 2], f: d }), {
    'a.b': 1, 'a.c.d': 2, e: [1, 2], f: d,
  });
});

test('compactObject removes null, undefined and empty strings only', () => {
  assert.deepEqual(compactObject({ q: 'shoes', page: null, x: undefined, sort: '', size: 0, f: false }), {
    q: 'shoes', size: 0, f: false,
  });
});
