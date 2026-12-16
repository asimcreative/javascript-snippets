# Async snippets

Abortable sleep, timeouts, retries with backoff, concurrency limits, polling and promise helpers. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/async.test.js`](../tests/async.test.js).

Source: [`src/async.js`](../src/async.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#async)

| Snippet | What it does |
| --- | --- |
| [`sleep`](#sleep) | Wait for a number of milliseconds. |
| [`withTimeout`](#withtimeout) | Reject if a promise takes longer than `ms`. |
| [`retry`](#retry) | Retry an async function with exponential backoff and jitter. |
| [`mapLimit`](#maplimit) | Like `Promise.all(items.map(fn))` but with at most `limit` tasks running at the same time. |
| [`series`](#series) | Run async tasks one after another and collect the results. |
| [`pollUntil`](#polluntil) | Check a condition again and again until it returns something truthy, for example until a payment status changes. |
| [`dedupe`](#dedupe) | Share one in-flight promise between callers with the same key, so ten components asking for the same data at once make one request. |
| [`toResult`](#toresult) | Turn a promise into a `[error, data]` pair so you can handle failures without try/catch blocks. |
| [`createDeferred`](#createdeferred) | A promise you can resolve or reject from outside. |
| [`settle`](#settle) | Wait for all promises and split the results into values and errors. |

## sleep

Wait for a number of milliseconds. Pass an `AbortSignal` to stop waiting early (the promise then rejects with the abort reason).

| Parameter | Type | Notes |
| --- | --- | --- |
| `ms` | `number` |  |
| `options` | `{ signal?: AbortSignal }` | Optional. |

Returns `Promise<void>`.

```js
function sleep(ms, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
```

Example:

```js
await sleep(500);
```

## withTimeout

Reject if a promise takes longer than `ms`. The error has the name `TimeoutError`, like `AbortSignal.timeout()` uses.

| Parameter | Type | Notes |
| --- | --- | --- |
| `promise` | `Promise<T>` |  |
| `ms` | `number` |  |
| `message` | `string` | Optional. |

Returns `Promise<T>`.

```js
function withTimeout(promise, ms, message = `Timed out after ${ms} ms`) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new DOMException(message, 'TimeoutError')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
```

Example:

```js
const data = await withTimeout(loadReport(), 5000);
```

## retry

Retry an async function with exponential backoff and jitter. Decide which errors are worth retrying with `shouldRetry`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `(attempt: number) => Promise<T>` | Receives the attempt number, starting at 1. |
| `options` | `{ retries?: number, delay?: number, maxDelay?: number, factor?: number, jitter?: boolean, shouldRetry?: (error: unknown, attempt: number) => boolean }` | Optional. |

Returns `Promise<T>`.

```js
async function retry(fn, options = {}) {
  const { retries = 3, delay = 300, maxDelay = 10000, factor = 2, jitter = true, shouldRetry = () => true } = options;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      if (attempt > retries || !shouldRetry(error, attempt)) throw error;
      let wait = Math.min(delay * factor ** (attempt - 1), maxDelay);
      if (jitter) wait = wait / 2 + Math.random() * (wait / 2);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}
```

Example:

```js
const user = await retry(() => api.getUser(42), { retries: 3, delay: 500 });
```

## mapLimit

Like `Promise.all(items.map(fn))` but with at most `limit` tasks running at the same time. Results keep the input order. Great for uploading files or calling a rate limited API.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `limit` | `number` |  |
| `fn` | `(item: T, index: number) => Promise<R>` |  |

Returns `Promise<R[]>`.

```js
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  }
  const workers = Array.from({ length: Math.min(Math.max(limit, 1), items.length) }, worker);
  await Promise.all(workers);
  return results;
}
```

Example:

```js
const pages = await mapLimit(urls, 3, (url) => fetch(url).then((r) => r.text()));
```

## series

Run async tasks one after another and collect the results.

| Parameter | Type | Notes |
| --- | --- | --- |
| `tasks` | `(() => Promise<T>)[]` |  |

Returns `Promise<T[]>`.

```js
async function series(tasks) {
  const results = [];
  for (const task of tasks) results.push(await task());
  return results;
}
```

Example:

```js
await series([() => migrate(), () => seed(), () => warmCache()]);
```

## pollUntil

Check a condition again and again until it returns something truthy, for example until a payment status changes. Gives up after `timeout` ms.

| Parameter | Type | Notes |
| --- | --- | --- |
| `check` | `() => T \| Promise<T>` |  |
| `options` | `{ interval?: number, timeout?: number }` | Optional. |

Returns `Promise<T>`.

```js
async function pollUntil(check, { interval = 1000, timeout = 30000 } = {}) {
  const deadline = Date.now() + timeout;
  for (;;) {
    const result = await check();
    if (result) return result;
    if (Date.now() + interval > deadline) {
      throw new DOMException(`Condition not met within ${timeout} ms`, 'TimeoutError');
    }
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
}
```

Example:

```js
const paid = await pollUntil(async () => (await getOrder(42)).status === 'paid', { interval: 2000 });
```

## dedupe

Share one in-flight promise between callers with the same key, so ten components asking for the same data at once make one request.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `F` |  |
| `getKey` | `(...args: Parameters<F>) => string` | Optional. |

Returns `F`.

```js
function dedupe(fn, getKey = (...args) => JSON.stringify(args)) {
  const inFlight = new Map();
  return (...args) => {
    const key = getKey(...args);
    if (!inFlight.has(key)) {
      const promise = Promise.resolve()
        .then(() => fn(...args))
        .finally(() => inFlight.delete(key));
      inFlight.set(key, promise);
    }
    return inFlight.get(key);
  };
}
```

Example:

```js
const getUser = dedupe((id) => fetch(`/api/users/${id}`).then((r) => r.json()));
await Promise.all([getUser(1), getUser(1)]); // one request
```

## toResult

Turn a promise into a `[error, data]` pair so you can handle failures without try/catch blocks.

| Parameter | Type | Notes |
| --- | --- | --- |
| `promise` | `Promise<T>` |  |

Returns `Promise<[unknown, undefined] | [null, T]>`.

```js
async function toResult(promise) {
  try {
    return [null, await promise];
  } catch (error) {
    return [error ?? new Error('Rejected'), undefined];
  }
}
```

Example:

```js
const [error, user] = await toResult(getUser(42));
if (error) return showError(error);
```

## createDeferred

A promise you can resolve or reject from outside. `Promise.withResolvers()` does the same in newer runtimes; this works everywhere.

Returns `{ promise: Promise<T>, resolve: (value: T) => void, reject: (reason?: unknown) => void `.

```js
function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
```

Example:

```js
const ready = createDeferred();
socket.onopen = () => ready.resolve();
await ready.promise;
```

## settle

Wait for all promises and split the results into values and errors.

| Parameter | Type | Notes |
| --- | --- | --- |
| `promises` | `Promise<T>[]` |  |

Returns `Promise<{ values: T[], errors: unknown[] `.

```js
async function settle(promises) {
  const results = await Promise.allSettled(promises);
  return {
    values: results.filter((r) => r.status === 'fulfilled').map((r) => r.value),
    errors: results.filter((r) => r.status === 'rejected').map((r) => r.reason),
  };
}
```

Example:

```js
const { values, errors } = await settle(files.map(upload));
console.log(`${values.length} uploaded, ${errors.length} failed`);
```
