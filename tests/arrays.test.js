import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  chunk, unique, uniqueBy, groupBy, countBy, partition, zip, range,
  shuffle, difference, intersection, sortBy, sumBy,
} from '../src/arrays.js';

test('chunk splits and keeps the remainder', () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(chunk([], 3), []);
  assert.deepEqual(chunk([1, 2], 5), [[1, 2]]);
  assert.throws(() => chunk([1], 0), RangeError);
  assert.throws(() => chunk([1], 1.5), RangeError);
});

test('unique keeps the first of each value, NaN included', () => {
  assert.deepEqual(unique([3, 1, 3, 2, 1]), [3, 1, 2]);
  assert.deepEqual(unique([NaN, NaN, 'a', 'a']), [NaN, 'a']);
});

test('uniqueBy uses the key and keeps the first item', () => {
  const rows = [{ id: 1, n: 'a' }, { id: 1, n: 'b' }, { id: 2, n: 'c' }];
  assert.deepEqual(uniqueBy(rows, (x) => x.id), [{ id: 1, n: 'a' }, { id: 2, n: 'c' }]);
});

test('groupBy returns a plain object of arrays', () => {
  const result = groupBy(['Lahore', 'Karachi', 'Larkana'], (c) => c[0]);
  assert.deepEqual(result, { L: ['Lahore', 'Larkana'], K: ['Karachi'] });
  assert.deepEqual(groupBy([], () => 'x'), {});
});

test('countBy counts per key', () => {
  assert.deepEqual(countBy(['paid', 'cod', 'cod'], (s) => s), { paid: 1, cod: 2 });
});

test('partition splits by a test', () => {
  assert.deepEqual(partition([1, 2, 3, 4, 5], (n) => n % 2 === 0), [[2, 4], [1, 3, 5]]);
});

test('zip stops at the shortest array', () => {
  assert.deepEqual(zip(['a', 'b', 'c'], [1, 2]), [['a', 1], ['b', 2]]);
  assert.deepEqual(zip([1], [2], [3]), [[1, 2, 3]]);
});

test('range handles steps in both directions', () => {
  assert.deepEqual(range(0, 5), [0, 1, 2, 3, 4]);
  assert.deepEqual(range(10, 0, -5), [10, 5]);
  assert.deepEqual(range(0, 1, 0.25), [0, 0.25, 0.5, 0.75]);
  assert.deepEqual(range(5, 0), []);
  assert.throws(() => range(0, 1, 0), RangeError);
});

test('shuffle is a permutation and does not touch the input', () => {
  const input = [1, 2, 3, 4, 5];
  const out = shuffle(input);
  assert.deepEqual(input, [1, 2, 3, 4, 5]);
  assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5]);
  // random() always 0 moves each item to the front in turn.
  assert.deepEqual(shuffle([1, 2, 3, 4], () => 0), [2, 3, 4, 1]);
});

test('difference and intersection', () => {
  assert.deepEqual(difference([1, 2, 3, 4], [2, 4]), [1, 3]);
  assert.deepEqual(intersection([1, 2, 2, 3], [2, 3, 4]), [2, 3]);
});

test('sortBy sorts a copy, numbers and strings, asc and desc', () => {
  const input = [3, 10, 2];
  assert.deepEqual(sortBy(input, (x) => x), [2, 3, 10]);
  assert.deepEqual(sortBy(input, (x) => x, 'desc'), [10, 3, 2]);
  assert.deepEqual(input, [3, 10, 2]);
  assert.deepEqual(sortBy(['b', 'A', 'a'], (x) => x.toLowerCase()), ['A', 'a', 'b']);
});

test('sumBy adds up values', () => {
  assert.equal(sumBy([{ qty: 2 }, { qty: 3 }], (x) => x.qty), 5);
  assert.equal(sumBy([], () => 1), 0);
});
