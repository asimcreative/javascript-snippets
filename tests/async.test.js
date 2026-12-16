import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sleep, withTimeout, retry, mapLimit, series, pollUntil, dedupe, toResult,
  createDeferred, settle,
} from '../src/async.js';

test('sleep waits and can be aborted', async () => {
  const start = Date.now();
  await sleep(30);
  assert.ok(Date.now() - start >= 25);
  const controller = new AbortController();
  const pending = sleep(10000, { signal: controller.signal });
  controller.abort(new Error('stop'));
  await assert.rejects(pending, /stop/);
  await assert.rejects(sleep(10, { signal: AbortSignal.abort('early') }), (r) => r === 'early');
});

test('withTimeout resolves fast promises and rejects slow ones', async () => {
  assert.equal(await withTimeout(Promise.resolve(7), 50), 7);
  await assert.rejects(withTimeout(sleep(200), 20), { name: 'TimeoutError' });
  await assert.rejects(withTimeout(Promise.reject(new Error('boom')), 50), /boom/);
});

test('retry tries again and then gives up', async () => {
  let calls = 0;
  const value = await retry(async (attempt) => {
    calls++;
    if (attempt < 3) throw new Error('flaky');
    return 'ok';
  }, { delay: 1 });
  assert.equal(value, 'ok');
  assert.equal(calls, 3);

  calls = 0;
  await assert.rejects(retry(async () => { calls++; throw new Error('down'); }, { retries: 2, delay: 1 }), /down/);
  assert.equal(calls, 3);

  calls = 0;
  await assert.rejects(
    retry(async () => { calls++; throw new TypeError('bad input'); }, { delay: 1, shouldRetry: (e) => !(e instanceof TypeError) }),
    TypeError,
  );
  assert.equal(calls, 1);
});

test('mapLimit keeps order and never exceeds the limit', async () => {
  let running = 0;
  let peak = 0;
  const result = await mapLimit([30, 10, 20, 5, 15], 2, async (ms, i) => {
    running++;
    peak = Math.max(peak, running);
    await sleep(ms);
    running--;
    return i * 10;
  });
  assert.deepEqual(result, [0, 10, 20, 30, 40]);
  assert.equal(peak, 2);
  assert.deepEqual(await mapLimit([], 3, async (x) => x), []);
});

test('series runs tasks one at a time in order', async () => {
  const log = [];
  const task = (name, ms) => async () => { log.push(`start ${name}`); await sleep(ms); log.push(`end ${name}`); return name; };
  assert.deepEqual(await series([task('a', 20), task('b', 1)]), ['a', 'b']);
  assert.deepEqual(log, ['start a', 'end a', 'start b', 'end b']);
});

test('pollUntil returns the first truthy value or times out', async () => {
  let n = 0;
  assert.equal(await pollUntil(() => (++n >= 3 ? 'paid' : false), { interval: 5, timeout: 1000 }), 'paid');
  await assert.rejects(pollUntil(() => false, { interval: 10, timeout: 30 }), { name: 'TimeoutError' });
});

test('dedupe shares in-flight promises and then forgets them', async () => {
  let calls = 0;
  const get = dedupe(async (id) => { calls++; await sleep(10); return { id }; });
  const [a, b, c] = await Promise.all([get(1), get(1), get(2)]);
  assert.equal(a, b);
  assert.deepEqual(c, { id: 2 });
  assert.equal(calls, 2);
  await get(1);
  assert.equal(calls, 3);
});

test('toResult returns error and data pairs', async () => {
  assert.deepEqual(await toResult(Promise.resolve(5)), [null, 5]);
  const [error, data] = await toResult(Promise.reject(new Error('nope')));
  assert.equal(error.message, 'nope');
  assert.equal(data, undefined);
  const [e2] = await toResult(Promise.reject(undefined));
  assert.ok(e2 instanceof Error);
});

test('createDeferred resolves from outside', async () => {
  const d = createDeferred();
  setTimeout(() => d.resolve('open'), 5);
  assert.equal(await d.promise, 'open');
  const r = createDeferred();
  r.reject(new Error('closed'));
  await assert.rejects(r.promise, /closed/);
});

test('settle splits values and errors', async () => {
  const result = await settle([Promise.resolve(1), Promise.reject(new Error('x')), Promise.resolve(3)]);
  assert.deepEqual(result.values, [1, 3]);
  assert.equal(result.errors.length, 1);
});
