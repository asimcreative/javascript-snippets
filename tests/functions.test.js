import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { debounce, throttle, once, memoize, pipe, curry, rafThrottle } from '../src/functions.js';

test('debounce runs once with the last arguments after quiet time', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const d = debounce(fn, 300);
  d('a');
  t.mock.timers.tick(200);
  d('ab');
  t.mock.timers.tick(200);
  d('abc');
  assert.equal(fn.mock.callCount(), 0);
  t.mock.timers.tick(300);
  assert.equal(fn.mock.callCount(), 1);
  assert.deepEqual(fn.mock.calls[0].arguments, ['abc']);
});

test('debounce cancel and flush', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const d = debounce(fn, 100);
  d(1);
  d.cancel();
  t.mock.timers.tick(200);
  assert.equal(fn.mock.callCount(), 0);
  d(2);
  d.flush();
  assert.deepEqual(fn.mock.calls[0].arguments, [2]);
  d.flush();
  t.mock.timers.tick(200);
  assert.equal(fn.mock.callCount(), 1);
});

test('debounce keeps this', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const obj = { name: 'box', seen: null, run: debounce(function () { this.seen = this.name; }, 10) };
  obj.run();
  t.mock.timers.tick(10);
  assert.equal(obj.seen, 'box');
});

test('throttle runs at once, then once per window with the latest args', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  const fn = t.mock.fn();
  const th = throttle(fn, 100);
  th(1);
  th(2);
  th(3);
  assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), [1]);
  t.mock.timers.tick(100);
  assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), [1, 3]);
  t.mock.timers.tick(100);
  th(4);
  assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), [1, 3, 4]);
  th(5);
  th.cancel();
  t.mock.timers.tick(500);
  assert.equal(fn.mock.callCount(), 3);
});

test('once runs one time and caches the result', () => {
  const fn = mock.fn(() => Math.random());
  const init = once(fn);
  assert.equal(init(), init());
  assert.equal(fn.mock.callCount(), 1);
});

test('memoize caches by key and respects maxSize', () => {
  const fn = mock.fn((n) => n * n);
  const m = memoize(fn, { maxSize: 2 });
  assert.equal(m(9), 81);
  assert.equal(m(9), 81);
  assert.equal(fn.mock.callCount(), 1);
  m(2);
  m(9); // 9 becomes most recent
  m(3); // drops 2
  assert.deepEqual([...m.cache.keys()], [9, 3]);
  const add = memoize((a, b) => a + b, { getKey: (a, b) => `${a}|${b}` });
  assert.equal(add(1, 2), 3);
  assert.equal(add(1, 3), 4);
});

test('pipe and curry', () => {
  assert.equal(pipe((s) => s.trim(), (s) => s.toUpperCase())('  cod  '), 'COD');
  assert.equal(pipe()(5), 5);
  const add3 = curry((a, b, c) => a + b + c);
  assert.equal(add3(1)(2)(3), 6);
  assert.equal(add3(1, 2)(3), 6);
  assert.equal(add3(1)(2, 3), 6);
  assert.equal(curry((rate, amount) => amount * (1 + rate))(0.18)(1000), 1180);
});

test('rafThrottle runs once per frame with the latest args', () => {
  const frames = new Map();
  let id = 0;
  globalThis.requestAnimationFrame = (cb) => { frames.set(++id, cb); return id; };
  globalThis.cancelAnimationFrame = (n) => frames.delete(n);
  const runFrames = () => { const cbs = [...frames.values()]; frames.clear(); cbs.forEach((cb) => cb(0)); };
  try {
    const fn = mock.fn();
    const th = rafThrottle(fn);
    th(1); th(2); th(3);
    assert.equal(frames.size, 1);
    runFrames();
    assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), [3]);
    th(4);
    th.cancel();
    runFrames();
    assert.equal(fn.mock.callCount(), 1);
  } finally {
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  }
});
