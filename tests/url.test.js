import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseQuery, toQueryString, updateQuery, buildUrl, isAbsoluteUrl, getDomain,
  isSafeRedirect, whatsappLink,
} from '../src/url.js';

test('parseQuery handles repeats, full URLs and hashes', () => {
  assert.deepEqual(parseQuery('?q=kurta&size=M&size=L'), { q: 'kurta', size: ['M', 'L'] });
  assert.deepEqual(parseQuery('https://x.example/s?a=1&b=two+words#top'), { a: '1', b: 'two words' });
  assert.deepEqual(parseQuery('a=%D8%A7%D8%B1%D8%AF%D9%88'), { a: 'اردو' });
  assert.deepEqual(parseQuery(''), {});
});

test('toQueryString skips empties and repeats arrays', () => {
  assert.equal(toQueryString({ q: 'shalwar kameez', size: ['M', 'L'], page: null }), 'q=shalwar+kameez&size=M&size=L');
  assert.equal(toQueryString({ zero: 0, f: false, x: undefined }), 'zero=0&f=false');
  assert.equal(toQueryString({ city: 'کراچی' }), 'city=%DA%A9%D8%B1%D8%A7%DA%86%DB%8C');
});

test('updateQuery keeps relative URLs relative', () => {
  assert.equal(updateQuery('/shop?page=2&sort=new', { page: 3, sort: null }), '/shop?page=3');
  assert.equal(updateQuery('/shop#grid', { q: 'a b' }), '/shop?q=a+b#grid');
  assert.equal(updateQuery('https://x.example/p?a=1', { b: 2 }), 'https://x.example/p?a=1&b=2');
});

test('buildUrl joins without double slashes', () => {
  assert.equal(buildUrl('https://api.example.com/v1/', '/orders', { status: 'cod' }), 'https://api.example.com/v1/orders?status=cod');
  assert.equal(buildUrl('https://api.example.com/v1', 'orders/5'), 'https://api.example.com/v1/orders/5');
  assert.equal(buildUrl('https://api.example.com', 'x', { a: null }), 'https://api.example.com/x');
});

test('isAbsoluteUrl', () => {
  assert.equal(isAbsoluteUrl('https://example.com'), true);
  assert.equal(isAbsoluteUrl('mailto:hello@example.com'), true);
  assert.equal(isAbsoluteUrl('//cdn.example.com/a.js'), true);
  assert.equal(isAbsoluteUrl('/checkout'), false);
  assert.equal(isAbsoluteUrl('cart'), false);
});

test('getDomain strips www', () => {
  assert.equal(getDomain('https://www.daraz.pk/products/123'), 'daraz.pk');
  assert.equal(getDomain('http://shop.example.com:8080/'), 'shop.example.com');
});

test('isSafeRedirect blocks open redirects', () => {
  const origin = 'https://shop.example.com';
  assert.equal(isSafeRedirect('/account/orders', origin), true);
  assert.equal(isSafeRedirect('cart?x=1', origin), true);
  assert.equal(isSafeRedirect('https://shop.example.com/a', origin), true);
  for (const bad of ['//evil.example', 'https://evil.example', '/\\evil.example', 'javascript:alert(1)', '\t//evil.example', 'https://shop.example.com.evil.example/']) {
    assert.equal(isSafeRedirect(bad, origin), false, bad);
  }
  assert.equal(isSafeRedirect(null, origin), false);
});

test('whatsappLink normalises Pakistani numbers', () => {
  assert.equal(whatsappLink('0300 1234567', 'Is this in stock?'), 'https://wa.me/923001234567?text=Is%20this%20in%20stock%3F');
  assert.equal(whatsappLink('+92 300 1234567'), 'https://wa.me/923001234567');
  assert.equal(whatsappLink('0092-300-1234567'), 'https://wa.me/923001234567');
  assert.equal(whatsappLink('3001234567'), 'https://wa.me/923001234567');
  assert.equal(whatsappLink('+971 50 123 4567'), 'https://wa.me/971501234567');
});
