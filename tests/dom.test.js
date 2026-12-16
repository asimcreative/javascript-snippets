import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  qs, qsa, h, delegate, serializeForm, fillForm, siblings, onReady, setLanguage,
  trapFocus, onClickOutside, downloadFile,
} from '../src/dom.js';
import { setupDom } from './helpers/dom.js';

let env;
beforeEach(() => {
  env = setupDom(`
    <ul id="list"><li class="item" data-sku="A">A <button class="remove">x</button></li><li class="item" data-sku="B">B</li><li id="c">C</li></ul>
    <form id="checkout">
      <input name="name" value="Ayesha">
      <select name="city"><option>Karachi</option><option selected>Lahore</option></select>
      <input type="radio" name="payment" value="card"><input type="radio" name="payment" value="cod" checked>
      <input type="checkbox" name="extras" value="gift-wrap" checked><input type="checkbox" name="extras" value="sms" checked><input type="checkbox" name="extras" value="call">
      <input type="checkbox" name="terms" value="yes" checked>
      <select name="sizes" multiple><option selected>S</option><option>M</option><option selected>L</option></select>
      <input type="file" name="receipt">
      <textarea name="notes">Leave at gate</textarea>
    </form>`);
});
afterEach(() => env.cleanup());

test('qs throws a clear error and qsa returns an array', () => {
  assert.equal(qs('#list').tagName, 'UL');
  assert.throws(() => qs('#nope'), /No element matches "#nope"/);
  const items = qsa('.item');
  assert.ok(Array.isArray(items));
  assert.deepEqual(items.map((li) => li.dataset.sku), ['A', 'B']);
  assert.equal(qsa('li', qs('#list')).length, 3);
});

test('h builds elements safely', () => {
  let clicked = 0;
  const el = h('button', { class: ['btn', false && 'x', 'primary'], type: 'button', formnovalidate: true, hidden: false,
    dataset: { sku: 'KRT' }, style: { color: 'red' }, onClick: () => clicked++ },
  'Add ', h('strong', null, 'now'), null, 3, ['<b>raw</b>']);
  assert.equal(el.className, 'btn primary');
  assert.equal(el.getAttribute('type'), 'button');
  assert.equal(el.hasAttribute('formnovalidate'), true);
  assert.equal(el.hasAttribute('hidden'), false);
  assert.equal(el.dataset.sku, 'KRT');
  assert.equal(el.style.color, 'red');
  assert.equal(el.innerHTML, 'Add <strong>now</strong>3&lt;b&gt;raw&lt;/b&gt;');
  el.click();
  assert.equal(clicked, 1);
});

test('delegate handles current and future children and can be removed', () => {
  const list = qs('#list');
  const seen = [];
  const off = delegate(list, 'click', '.item', (event, li) => seen.push(li.dataset.sku));
  qs('.remove').click();
  list.append(h('li', { class: 'item', dataset: { sku: 'NEW' } }, 'new'));
  qs('[data-sku="NEW"]').click();
  qs('#c').click();
  assert.deepEqual(seen, ['A', 'NEW']);
  off();
  qs('.remove').click();
  assert.equal(seen.length, 2);
});

test('serializeForm reads every kind of field', () => {
  assert.deepEqual(serializeForm(qs('#checkout')), {
    name: 'Ayesha', city: 'Lahore', payment: 'cod', extras: ['gift-wrap', 'sms'], terms: 'yes',
    sizes: ['S', 'L'], notes: 'Leave at gate',
  });
});

test('fillForm sets inputs, selects, radios and checkboxes', () => {
  const form = qs('#checkout');
  fillForm(form, { name: 'Bilal', city: 'Karachi', payment: 'card', extras: ['call'], terms: false, sizes: ['M'], notes: null, receipt: 'x' });
  assert.deepEqual(serializeForm(form), { name: 'Bilal', city: 'Karachi', payment: 'card', extras: ['call'], sizes: ['M'], notes: '' });
});

test('siblings excludes the element itself', () => {
  assert.deepEqual(siblings(qs('#c')).map((li) => li.dataset.sku), ['A', 'B']);
  assert.deepEqual(siblings(document.createElement('div')), []);
});

test('onReady runs now when the document is ready, or later', () => {
  let ran = 0;
  onReady(() => ran++);
  assert.equal(ran, 1);
  Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true });
  onReady(() => ran++);
  assert.equal(ran, 1);
  document.dispatchEvent(new Event('DOMContentLoaded'));
  document.dispatchEvent(new Event('DOMContentLoaded'));
  assert.equal(ran, 2);
});

test('setLanguage sets lang and dir', () => {
  assert.equal(setLanguage('ur-PK'), 'rtl');
  assert.equal(document.documentElement.lang, 'ur-PK');
  assert.equal(document.documentElement.dir, 'rtl');
  assert.equal(setLanguage('en'), 'ltr');
  assert.equal(document.documentElement.dir, 'ltr');
  assert.equal(setLanguage('sd'), 'rtl');
});

test('trapFocus wraps Tab and Shift+Tab', () => {
  const modal = h('div', {}, h('button', { id: 'first' }, '1'), h('input', { id: 'mid' }), h('button', { id: 'hiddenBtn', hidden: true }, 'h'), h('a', { href: '#', id: 'last' }, 'x'));
  document.body.append(modal);
  const release = trapFocus(modal);
  const tab = (shiftKey = false) => {
    const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
    document.activeElement.dispatchEvent(event);
    return event.defaultPrevented;
  };
  qs('#last').focus();
  assert.equal(tab(), true);
  assert.equal(document.activeElement.id, 'first');
  assert.equal(tab(true), true);
  assert.equal(document.activeElement.id, 'last');
  qs('#mid').focus();
  assert.equal(tab(), false);
  release();
  qs('#last').focus();
  assert.equal(tab(), false);
});

test('onClickOutside fires on outside pointerdown and Escape', () => {
  const menu = h('div', {}, h('button', { id: 'inside' }, 'in'));
  document.body.append(menu);
  const events = [];
  const stop = onClickOutside(menu, (e) => events.push(e.type));
  qs('#inside').dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
  qs('#c').dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  assert.deepEqual(events, ['pointerdown', 'keydown']);
  stop();
  qs('#c').dispatchEvent(new window.Event('pointerdown', { bubbles: true }));
  assert.equal(events.length, 2);
});

test('downloadFile clicks a temporary link with a blob URL', async () => {
  const clicks = [];
  document.addEventListener('click', (event) => {
    clicks.push({ download: event.target.download, href: event.target.href });
    event.preventDefault();
  });
  downloadFile('name,city\nAli,Karachi', 'customers.csv', 'text/csv');
  assert.equal(clicks.length, 1);
  assert.equal(clicks[0].download, 'customers.csv');
  assert.match(clicks[0].href, /^blob:/);
  assert.equal(document.querySelector('a[download]'), null);
  await new Promise((r) => setTimeout(r, 5));
});
