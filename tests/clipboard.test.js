import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyText, readClipboardText, copyRichText, bindCopyButtons } from '../src/clipboard.js';
import { setupDom } from './helpers/dom.js';

function fakeClipboard(window, { fail = false } = {}) {
  const clip = {
    text: '',
    items: null,
    async writeText(t) { if (fail) throw new DOMException('denied', 'NotAllowedError'); clip.text = t; },
    async readText() { if (fail) throw new DOMException('denied', 'NotAllowedError'); return clip.text; },
    async write(items) { if (fail) throw new DOMException('denied', 'NotAllowedError'); clip.items = items; },
  };
  Object.defineProperty(window.navigator, 'clipboard', { value: clip, configurable: true });
  return clip;
}

test('copyText uses the Clipboard API when available', async (t) => {
  const { window, cleanup } = setupDom();
  t.after(cleanup);
  const clip = fakeClipboard(window);
  assert.equal(await copyText('ORDER-42'), true);
  assert.equal(clip.text, 'ORDER-42');
});

test('copyText falls back to execCommand and cleans up', async (t) => {
  const { window, document, cleanup } = setupDom('<p id="p">keep me selected</p>');
  t.after(cleanup);
  fakeClipboard(window, { fail: true });
  let copied = null;
  document.execCommand = (cmd) => {
    const ta = document.querySelector('textarea');
    copied = cmd === 'copy' && ta ? ta.value : null;
    return true;
  };
  const range = document.createRange();
  range.selectNodeContents(document.getElementById('p'));
  document.getSelection().addRange(range);
  assert.equal(await copyText('fallback text'), true);
  assert.equal(copied, 'fallback text');
  assert.equal(document.querySelector('textarea'), null);
  assert.equal(document.getSelection().toString(), 'keep me selected');
  document.execCommand = () => { throw new Error('unsupported'); };
  assert.equal(await copyText('x'), false);
});

test('readClipboardText returns text or null', async (t) => {
  const { window, cleanup } = setupDom();
  t.after(cleanup);
  const clip = fakeClipboard(window);
  clip.text = 'TRK123';
  assert.equal(await readClipboardText(), 'TRK123');
  fakeClipboard(window, { fail: true });
  assert.equal(await readClipboardText(), null);
});

test('copyRichText writes html and plain text, or falls back', async (t) => {
  const { window, cleanup } = setupDom();
  t.after(cleanup);
  const clip = fakeClipboard(window);
  globalThis.ClipboardItem = class { constructor(data) { this.data = data; } };
  t.after(() => delete globalThis.ClipboardItem);
  assert.equal(await copyRichText('<b>Hi</b>', 'Hi'), true);
  const data = clip.items[0].data;
  assert.equal(await data['text/html'].text(), '<b>Hi</b>');
  assert.equal(await data['text/plain'].text(), 'Hi');
  delete globalThis.ClipboardItem;
  assert.equal(await copyRichText('<b>Yo</b>', 'Yo'), true);
  assert.equal(clip.text, 'Yo');
  fakeClipboard(window, { fail: true });
  assert.equal(await copyRichText('<b>x</b>', 'x'), false);
});

test('bindCopyButtons copies attribute values and target text', async (t) => {
  const { window, document, cleanup } = setupDom(`
    <button id="a" data-copy="PK36SCBL0000001123456702">Copy IBAN</button>
    <code id="coupon"> EID25 </code>
    <button id="b" data-copy-target="#coupon"><span>Copy code</span></button>
    <input id="tracking" value="TRK-9">
    <button id="c" data-copy-target="#tracking">Copy</button>`);
  t.after(cleanup);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const clip = fakeClipboard(window);
  const unbind = bindCopyButtons(document, { label: 'Done', duration: 1000 });
  const click = async (el) => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); await new Promise((r) => setImmediate(r)); };

  await click(document.getElementById('a'));
  assert.equal(clip.text, 'PK36SCBL0000001123456702');
  assert.equal(document.getElementById('a').textContent, 'Done');
  t.mock.timers.tick(1000);
  assert.equal(document.getElementById('a').textContent, 'Copy IBAN');

  await click(document.querySelector('#b span'));
  assert.equal(clip.text, 'EID25');
  await click(document.getElementById('c'));
  assert.equal(clip.text, 'TRK-9');

  unbind();
  clip.text = '';
  await click(document.getElementById('a'));
  assert.equal(clip.text, '');
});
