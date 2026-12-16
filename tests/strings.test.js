import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  capitalize, titleCase, slugify, words, camelCase, kebabCase, snakeCase,
  truncate, countWords, escapeHtml, interpolate, maskString, isRtl, initials,
} from '../src/strings.js';

test('capitalize', () => {
  assert.equal(capitalize('karachi'), 'Karachi');
  assert.equal(capitalize(''), '');
  assert.equal(capitalize('iPhone'), 'IPhone');
});

test('titleCase keeps small words lowercase except first', () => {
  assert.equal(titleCase('the state bank of pakistan'), 'The State Bank of Pakistan');
  assert.equal(titleCase('OF MICE AND MEN'), 'Of Mice and Men');
});

test('slugify handles accents, symbols and Urdu', () => {
  assert.equal(slugify('  Crème Brûlée & Chai, Lahore! '), 'creme-brulee-chai-lahore');
  assert.equal(slugify('Hello---World__2026'), 'hello-world-2026');
  assert.equal(slugify('پاکستان زندہ باد'), 'پاکستان-زندہ-باد');
  assert.equal(slugify('آم'), 'آم');
  assert.equal(slugify('!!!'), '');
});

test('words and case converters', () => {
  assert.deepEqual(words('parseHTTPResponse_fast-mode'), ['parse', 'http', 'response', 'fast', 'mode']);
  assert.deepEqual(words(''), []);
  assert.equal(camelCase('order_total amount'), 'orderTotalAmount');
  assert.equal(camelCase('Order-ID'), 'orderId');
  assert.equal(kebabCase('orderTotal Amount'), 'order-total-amount');
  assert.equal(snakeCase('orderTotal-Amount'), 'order_total_amount');
});

test('truncate counts graphemes', () => {
  assert.equal(truncate('Free delivery across Pakistan', 13), 'Free deliver…');
  assert.equal(truncate('Hi 👋🏽 there', 5), 'Hi 👋🏽…');
  assert.equal(truncate('short', 10), 'short');
  assert.equal(truncate('abcdef', 4, '...'), 'a...');
});

test('countWords works for English and Urdu', () => {
  assert.equal(countWords("It's a COD order, isn't it?"), 6);
  assert.equal(countWords('میرا نام علی ہے', 'ur'), 4);
  assert.equal(countWords('   '), 0);
});

test('escapeHtml escapes all five characters', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(escapeHtml(42), '42');
});

test('interpolate fills known keys and leaves unknown ones', () => {
  assert.equal(interpolate('Hi {name}, {missing}', { name: 'Sara' }), 'Hi Sara, {missing}');
  assert.equal(interpolate('{n}', { n: 0 }), '0');
});

test('maskString keeps separators and the last characters', () => {
  assert.equal(maskString('0300-1234567', 3), '••••-••••567');
  assert.equal(maskString('4111 1111 1111 1234'), '•••• •••• •••• 1234');
  assert.equal(maskString('12', 4), '12');
});

test('isRtl detects Urdu text', () => {
  assert.equal(isRtl('آپ کا آرڈر'), true);
  assert.equal(isRtl('Order 42 آرڈر'), false);
  assert.equal(isRtl('123'), false);
});

test('initials', () => {
  assert.equal(initials('Muhammad Asim Saleem'), 'MA');
  assert.equal(initials('  ayesha  '), 'A');
  assert.equal(initials('Muhammad Asim Saleem', 3), 'MAS');
});
