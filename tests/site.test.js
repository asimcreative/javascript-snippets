// Smoke tests for the preview site: index.html + js/data.js + js/app.js run in jsdom.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { ROOT } from '../scripts/build.js';

const html = readFileSync(join(ROOT, 'index.html'), 'utf8');

function load(url = 'https://asimcreative.github.io/javascript-snippets/') {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.eval(readFileSync(join(ROOT, 'js', 'data.js'), 'utf8'));
  window.eval(readFileSync(join(ROOT, 'js', 'app.js'), 'utf8'));
  return window;
}

const visible = (window) => [...window.document.querySelectorAll('.card')].filter((c) => !c.hidden);

test('head has SEO, Open Graph and canonical tags', () => {
  assert.match(html, /<meta name="description" content="[^"]{80,}">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/asimcreative\.github\.io\/javascript-snippets\/">/);
  for (const prop of ['og:title', 'og:description', 'og:url', 'og:type']) assert.match(html, new RegExp(`property="${prop}"`));
  assert.match(html, /<html lang="en">/);
  assert.match(html, /name="viewport"/);
});

test('local assets exist, nothing loads from another site', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs.filter((r) => !/^(https?:|#|\.\/$|mailto:)/.test(r))) {
    assert.ok(existsSync(join(ROOT, ref)), `missing ${ref}`);
  }
  assert.doesNotMatch(html, /<(script|link)[^>]+(src|href)="https?:\/\/(?!asimcreative\.github\.io)/);
  assert.ok(existsSync(join(ROOT, '.nojekyll')));
});

test('footer credits the author and links the repo', () => {
  assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Asim Saleem<\/a>/);
  assert.match(html, /href="https:\/\/github\.com\/asimcreative\/javascript-snippets"/);
});

test('renders one card per snippet with exact, highlighted code', () => {
  const window = load();
  const data = window.SNIPPETS;
  const cards = window.document.querySelectorAll('.card');
  assert.equal(cards.length, data.count);
  data.snippets.forEach((s, i) => {
    assert.equal(cards[i].id, s.name);
    assert.equal(cards[i].querySelector('.code').textContent, s.code, `${s.name} code changed by the highlighter`);
    assert.equal(cards[i].querySelector('.example').textContent, s.example);
  });
  assert.ok(window.document.querySelector('.tok-keyword') && window.document.querySelector('.tok-regex'));
  assert.equal(window.document.querySelectorAll('#filters .chip').length, data.categories.length + 1);
  assert.match(window.document.getElementById('status').textContent, new RegExp(`^${data.count} snippets`));
});

test('search matches every word and the empty state shows', async () => {
  const window = load();
  const input = window.document.getElementById('q');
  input.value = 'retry fetch';
  input.dispatchEvent(new window.Event('input'));
  await new Promise((r) => setTimeout(r, 200));
  const names = visible(window).map((c) => c.id);
  assert.ok(names.includes('fetchWithRetry'));
  assert.ok(!names.includes('chunk'));
  assert.match(window.location.search, /q=retry/);
  input.value = 'zzzz-nothing';
  input.dispatchEvent(new window.Event('input'));
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(visible(window).length, 0);
  assert.equal(window.document.getElementById('empty').hidden, false);
  window.document.getElementById('clear').click();
  assert.equal(visible(window).length, window.SNIPPETS.count);
});

test('category chips filter and set aria-pressed', () => {
  const window = load();
  const chip = window.document.querySelector('.chip[data-category="validation"]');
  chip.click();
  assert.equal(chip.getAttribute('aria-pressed'), 'true');
  assert.ok(visible(window).every((c) => c.dataset.category === 'validation'));
  assert.equal(window.location.hash, '#validation');
});

test('deep links open a category or a snippet', () => {
  let window = load('https://asimcreative.github.io/javascript-snippets/#intl');
  assert.ok(visible(window).every((c) => c.dataset.category === 'intl'));
  window = load('https://asimcreative.github.io/javascript-snippets/?q=cnic#debounce');
  const card = window.document.getElementById('debounce');
  assert.equal(card.hidden, false);
  assert.equal(card.querySelector('details').open, true);
});

test('theme toggle switches and remembers the theme', () => {
  const window = load();
  window.document.documentElement.setAttribute('data-theme', 'light');
  const toggle = window.document.getElementById('theme-toggle');
  toggle.click();
  assert.equal(window.document.documentElement.getAttribute('data-theme'), 'dark');
  assert.equal(window.localStorage.getItem('jss-theme'), 'dark');
  assert.equal(toggle.getAttribute('aria-label'), 'Switch to light theme');
});
