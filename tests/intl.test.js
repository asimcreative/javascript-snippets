import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPKR, formatCurrency, formatDateTime, formatUrduDate, timeAgo, formatList,
  pluralize, ordinal, displayName, naturalSort, toUrduDigits, toLatinDigits,
} from '../src/intl.js';

// ICU uses no-break and narrow no-break spaces; compare with plain spaces.
const plain = (s) => s.replace(/[  ]/g, ' ');

test('formatPKR shows paisa only when needed', () => {
  assert.equal(plain(formatPKR(1500)), 'Rs 1,500');
  assert.equal(plain(formatPKR(1500.5)), 'Rs 1,500.50');
  assert.equal(plain(formatPKR(1234567)), 'Rs 1,234,567');
  assert.equal(plain(formatPKR(0.999)), 'Rs 1');
  assert.match(formatPKR(1500, 'ur-PK'), /1,500/);
});

test('formatCurrency', () => {
  assert.equal(formatCurrency(49.99, 'USD'), '$49.99');
  assert.equal(plain(formatCurrency(250, 'AED', 'en-AE')), 'AED 250.00');
  assert.throws(() => formatCurrency(1, 'NOPE1'), RangeError);
});

test('formatDateTime uses the Karachi time zone', () => {
  const date = new Date('2026-12-16T10:30:00Z');
  assert.equal(plain(formatDateTime(date)), '16 Dec 2026, 3:30 pm');
  assert.equal(plain(formatDateTime(date, { hour: undefined, minute: undefined })), '16 Dec 2026');
  assert.equal(plain(formatDateTime(date, { timeZone: 'UTC' })), '16 Dec 2026, 10:30 am');
});

test('formatUrduDate', () => {
  assert.equal(formatUrduDate(new Date('2026-12-16T10:30:00Z')), '16 دسمبر، 2026');
  assert.match(formatUrduDate(new Date('2026-12-16T10:30:00Z'), 'full'), /بدھ/);
});

test('timeAgo picks a unit and supports Urdu', () => {
  const now = new Date(2026, 11, 16, 12, 0, 0);
  const at = (seconds) => new Date(now.getTime() + seconds * 1000);
  assert.equal(timeAgo(at(-180), 'en', now), '3 minutes ago');
  assert.equal(timeAgo(at(-30), 'en', now), '30 seconds ago');
  assert.equal(timeAgo(at(0), 'en', now), 'now');
  assert.equal(timeAgo(at(-86400), 'en', now), 'yesterday');
  assert.equal(timeAgo(at(2 * 86400), 'en', now), 'in 2 days');
  assert.equal(timeAgo(at(-3 * 604800), 'en', now), '3 weeks ago');
  assert.equal(timeAgo(at(-400 * 86400), 'en', now), 'last year');
  assert.equal(timeAgo(0, 'ur', 2 * 3600000), '2 گھنٹے پہلے');
});

test('formatList', () => {
  assert.equal(formatList(['Karachi', 'Lahore', 'Quetta']), 'Karachi, Lahore, and Quetta');
  assert.equal(formatList(['card', 'COD'], 'disjunction'), 'card or COD');
  assert.equal(formatList(['a']), 'a');
});

test('pluralize and ordinal', () => {
  assert.equal(pluralize(1, { one: 'item', other: 'items' }), '1 item');
  assert.equal(pluralize(0, { one: 'item', other: 'items' }), '0 items');
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111].map(ordinal),
    ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '23rd', '101st', '111th']);
});

test('displayName', () => {
  assert.equal(displayName('PK'), 'Pakistan');
  assert.equal(displayName('PK', 'region', 'ur'), 'پاکستان');
  assert.equal(displayName('ur', 'language'), 'Urdu');
  assert.equal(displayName('PKR', 'currency'), 'Pakistani Rupee');
});

test('naturalSort', () => {
  const input = ['file10', 'File2', 'file1'];
  assert.deepEqual(naturalSort(input), ['file1', 'File2', 'file10']);
  assert.deepEqual(input, ['file10', 'File2', 'file1']);
});

test('Urdu and Latin digits round trip', () => {
  assert.equal(toUrduDigits('0300-1234567'), '۰۳۰۰-۱۲۳۴۵۶۷');
  assert.equal(toUrduDigits(2026), '۲۰۲۶');
  assert.equal(toLatinDigits('۰۳۰۰-۱۲۳۴۵۶۷'), '0300-1234567');
  assert.equal(toLatinDigits('٤٥٦'), '456');
  assert.equal(toLatinDigits(toUrduDigits('9876543210')), '9876543210');
});
