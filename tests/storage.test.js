import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readJSON, writeJSON, setWithExpiry, getWithExpiry, removeByPrefix,
  isStorageAvailable, getCookie, setCookie,
} from '../src/storage.js';
import { MemoryStorage, setupDom } from './helpers/dom.js';

const throwing = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new DOMException('full', 'QuotaExceededError'); },
  removeItem() { throw new Error('blocked'); },
};

test('readJSON and writeJSON round trip and never throw', () => {
  const s = new MemoryStorage();
  assert.equal(writeJSON('cart', [{ sku: 'KRT-01', qty: 2 }], s), true);
  assert.deepEqual(readJSON('cart', [], s), [{ sku: 'KRT-01', qty: 2 }]);
  assert.deepEqual(readJSON('missing', [], s), []);
  s.setItem('broken', '{nope');
  assert.equal(readJSON('broken', 'fallback', s), 'fallback');
  assert.equal(readJSON('x', 1, throwing), 1);
  assert.equal(writeJSON('x', 1, throwing), false);
});

test('setWithExpiry and getWithExpiry expire entries', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const s = new MemoryStorage();
  assert.equal(setWithExpiry('promo', { shown: true }, 1000, s), true);
  assert.deepEqual(getWithExpiry('promo', null, s), { shown: true });
  t.mock.timers.tick(1000);
  assert.equal(getWithExpiry('promo', 'gone', s), 'gone');
  assert.equal(s.getItem('promo'), null);
  s.setItem('plain', '"not wrapped"');
  assert.equal(getWithExpiry('plain', 'fb', s), 'fb');
  assert.equal(getWithExpiry('none', undefined, s), null);
  assert.equal(setWithExpiry('x', 1, 10, throwing), false);
});

test('removeByPrefix removes only matching keys', () => {
  const s = new MemoryStorage();
  ['myshop:cart', 'myshop:user', 'other', 'myshop:theme'].forEach((k) => s.setItem(k, '1'));
  assert.equal(removeByPrefix('myshop:', s), 3);
  assert.equal(s.length, 1);
  assert.equal(s.key(0), 'other');
});

test('isStorageAvailable detects working and blocked storage', () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', { value: new MemoryStorage(), configurable: true });
    assert.equal(isStorageAvailable(), true);
    Object.defineProperty(globalThis, 'localStorage', { value: throwing, configurable: true });
    assert.equal(isStorageAvailable(), false);
    assert.equal(isStorageAvailable('noSuchStorage'), false);
  } finally {
    if (had) Object.defineProperty(globalThis, 'localStorage', had);
    else delete globalThis.localStorage;
  }
});

test('storage snippets use real localStorage by default (jsdom)', (t) => {
  const { cleanup } = setupDom();
  t.after(cleanup);
  assert.equal(writeJSON('k', { a: 1 }), true);
  assert.deepEqual(readJSON('k', null), { a: 1 });
  assert.equal(isStorageAvailable('sessionStorage'), true);
  assert.equal(removeByPrefix('k'), 1);
});

test('getCookie and setCookie (jsdom)', (t) => {
  const { document, cleanup } = setupDom();
  t.after(cleanup);
  setCookie('lang', 'ur', { days: 365 });
  setCookie('city name', 'Karachi & Lahore');
  assert.equal(getCookie('lang'), 'ur');
  assert.equal(getCookie('city name'), 'Karachi & Lahore');
  assert.equal(getCookie('missing'), null);
  setCookie('lang', '', { days: -1 });
  assert.equal(getCookie('lang'), null);
  assert.match(document.cookie, /city%20name=/);
});

test('getCookie is not broken by cookies with invalid percent-encoding', (t) => {
  const { document, cleanup } = setupDom();
  t.after(cleanup);
  document.cookie = 'sale%=yes';
  document.cookie = 'discount=50%';
  setCookie('lang', 'ur');
  assert.equal(getCookie('lang'), 'ur');
  assert.equal(getCookie('discount'), '50%');
  assert.equal(getCookie('missing'), null);
});

test('setCookie writes safe attributes', (t) => {
  const { cleanup } = setupDom();
  t.after(cleanup);
  const writes = [];
  Object.defineProperty(globalThis, 'document', { value: { set cookie(v) { writes.push(v); } }, configurable: true, writable: true });
  setCookie('a', 'b', { days: 1, domain: 'example.com' });
  setCookie('c', 'd', { sameSite: 'None', secure: false });
  assert.equal(writes[0], 'a=b; path=/; SameSite=Lax; max-age=86400; domain=example.com; Secure');
  assert.equal(writes[1], 'c=d; path=/; SameSite=None; Secure');
});
