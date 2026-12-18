import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp, roundTo, randomInt, average, median, formatLakh, toLakhCrore,
  formatCompact, parseLocaleNumber, percentOf,
} from '../src/numbers.js';

test('clamp', () => {
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(5, 0, 10), 5);
});

test('roundTo avoids floating point surprises', () => {
  assert.equal(roundTo(1.005, 2), 1.01);
  assert.equal(roundTo(2.675, 2), 2.68);
  assert.equal(roundTo(-1.005, 2), -1.01);
  assert.equal(roundTo(1234.5678, -2), 1200);
  assert.equal(roundTo(7.5), 8);
  // Numbers that String() writes in exponent notation.
  assert.equal(roundTo(1e-7, 2), 0);
  assert.equal(roundTo(0.000000123, 8), 0.00000012);
  assert.equal(roundTo(2.5e-7, 7), 0.0000003);
  assert.equal(roundTo(-2.5e-7, 7), -0.0000003);
  assert.equal(roundTo(1.5e21), 1.5e21);
  assert.equal(roundTo(1.23e25, -24), 1.2e25);
});

test('randomInt stays in range, ends included', () => {
  assert.equal(randomInt(1, 6, () => 0), 1);
  assert.equal(randomInt(1, 6, () => 0.9999999), 6);
  for (let i = 0; i < 200; i++) {
    const n = randomInt(3, 5);
    assert.ok(Number.isInteger(n) && n >= 3 && n <= 5);
  }
});

test('average and median', () => {
  assert.equal(average([4, 8, 6]), 6);
  assert.ok(Number.isNaN(average([])));
  const input = [7, 1, 3];
  assert.equal(median(input), 3);
  assert.deepEqual(input, [7, 1, 3]);
  assert.equal(median([1, 2, 3, 10]), 2.5);
  assert.ok(Number.isNaN(median([])));
});

test('formatLakh uses South Asian grouping', () => {
  assert.equal(formatLakh(12345678), '1,23,45,678');
  assert.equal(formatLakh(1500.756, 2), '1,500.76');
  assert.equal(formatLakh(999), '999');
});

test('toLakhCrore says amounts in words', () => {
  assert.equal(toLakhCrore(4500000), '45 lakh');
  assert.equal(toLakhCrore(12500000), '1.25 crore');
  assert.equal(toLakhCrore(95000), '95,000');
  assert.equal(toLakhCrore(-250000), '-2.5 lakh');
});

test('formatCompact', () => {
  assert.equal(formatCompact(1250), '1.3K');
  assert.equal(formatCompact(2500000), '2.5M');
  assert.equal(formatCompact(12), '12');
});

test('parseLocaleNumber reads several locales', () => {
  assert.equal(parseLocaleNumber('1,23,456.50'), 123456.5);
  assert.equal(parseLocaleNumber('1.234,5', 'de-DE'), 1234.5);
  assert.equal(parseLocaleNumber('-2,000'), -2000);
  assert.equal(parseLocaleNumber('Rs 1,500'), 1500);
  assert.ok(Number.isNaN(parseLocaleNumber('abc')));
});

test('percentOf', () => {
  assert.equal(percentOf(37, 120), 31);
  assert.equal(percentOf(1, 3, 1), 33.3);
  assert.equal(percentOf(5, 0), 0);
});
