# Debounce, throttle and functions snippets

Debounce, throttle, once, memoize with a size limit, pipe, curry and frame-based throttling. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/functions.test.js`](../tests/functions.test.js).

Source: [`src/functions.js`](../src/functions.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#functions)

| Snippet | What it does |
| --- | --- |
| [`debounce`](#debounce) | Wait until calls stop for `wait` ms, then run once with the last arguments. |
| [`throttle`](#throttle) | Run at most once every `wait` ms: right away on the first call, then once more at the end of the window with the latest arguments. |
| [`once`](#once) | Make a function that only runs the first time and then keeps returning that first result. |
| [`memoize`](#memoize) | Cache results by argument. |
| [`pipe`](#pipe) | Chain functions left to right: the output of each is the input of the next. |
| [`curry`](#curry) | Turn a function of several arguments into a chain of calls, each taking one or more arguments, until all are given. |
| [`rafThrottle`](#rafthrottle) | Throttle to one call per animation frame, for smooth scroll, drag and pointer handlers. |

## debounce

Wait until calls stop for `wait` ms, then run once with the last arguments. Ideal for search boxes and resize handlers. Comes with `cancel()` and `flush()`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `F` |  |
| `wait` | `number` | Milliseconds of quiet before running. |

Returns `F & { cancel: () => void, flush: () => void `.

```js
function debounce(fn, wait) {
  let timer;
  let lastArgs;
  let lastThis;
  const run = () => {
    timer = undefined;
    fn.apply(lastThis, lastArgs);
  };
  function debounced(...args) {
    lastArgs = args;
    lastThis = this;
    clearTimeout(timer);
    timer = setTimeout(run, wait);
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  debounced.flush = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      run();
    }
  };
  return debounced;
}
```

Example:

```js
const search = debounce((q) => console.log('search', q), 300);
input.addEventListener('input', (e) => search(e.target.value));
```

## throttle

Run at most once every `wait` ms: right away on the first call, then once more at the end of the window with the latest arguments. Good for scroll and mousemove handlers.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `F` |  |
| `wait` | `number` |  |

Returns `F & { cancel: () => void `.

```js
function throttle(fn, wait) {
  let last = 0;
  let timer;
  let pendingArgs;
  let pendingThis;
  function throttled(...args) {
    const now = Date.now();
    const remaining = wait - (now - last);
    if (remaining <= 0) {
      clearTimeout(timer);
      timer = undefined;
      last = now;
      fn.apply(this, args);
      return;
    }
    pendingArgs = args;
    pendingThis = this;
    timer ??= setTimeout(() => {
      timer = undefined;
      last = Date.now();
      fn.apply(pendingThis, pendingArgs);
    }, remaining);
  }
  throttled.cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    last = 0;
  };
  return throttled;
}
```

Example:

```js
window.addEventListener('scroll', throttle(updateProgressBar, 100));
```

## once

Make a function that only runs the first time and then keeps returning that first result. Good for one-time setup.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `F` |  |

Returns `F`.

```js
function once(fn) {
  let done = false;
  let result;
  return function (...args) {
    if (!done) {
      done = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}
```

Example:

```js
const init = once(() => Math.random());
init() === init() // => true
```

## memoize

Cache results by argument. The cache key is the first argument by default; pass `getKey` for several arguments. `maxSize` drops the oldest entries so the cache cannot grow forever.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `F` |  |
| `options` | `{ getKey?: (...args: Parameters<F>) => unknown, maxSize?: number }` | Optional. |

Returns `F & { cache: Map<unknown, ReturnType<F>> `.

```js
function memoize(fn, { getKey = (first) => first, maxSize = Infinity } = {}) {
  const cache = new Map();
  function memoized(...args) {
    const key = getKey(...args);
    if (cache.has(key)) {
      const value = cache.get(key);
      cache.delete(key);
      cache.set(key, value);
      return value;
    }
    const value = fn.apply(this, args);
    cache.set(key, value);
    if (cache.size > maxSize) cache.delete(cache.keys().next().value);
    return value;
  }
  memoized.cache = cache;
  return memoized;
}
```

Example:

```js
const slowSquare = (n) => n * n;
const fastSquare = memoize(slowSquare);
fastSquare(9) // => 81
```

## pipe

Chain functions left to right: the output of each is the input of the next.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fns` | `...((value: any) => any)` |  |

Returns `(value: any) => any`.

```js
function pipe(...fns) {
  return (value) => fns.reduce((acc, fn) => fn(acc), value);
}
```

Example:

```js
pipe((s) => s.trim(), (s) => s.toUpperCase())('  cod  ') // => 'COD'
```

## curry

Turn a function of several arguments into a chain of calls, each taking one or more arguments, until all are given.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `(...args: any[]) => any` |  |

Returns `(...args: any[]) => any`.

```js
function curry(fn) {
  return function curried(...args) {
    return args.length >= fn.length ? fn.apply(this, args) : (...more) => curried.apply(this, [...args, ...more]);
  };
}
```

Example:

```js
const addTax = curry((rate, amount) => amount * (1 + rate));
addTax(0.18)(1000) // => 1180
```

## rafThrottle

Throttle to one call per animation frame, for smooth scroll, drag and pointer handlers. The latest arguments win.

| Parameter | Type | Notes |
| --- | --- | --- |
| `fn` | `F` |  |

Returns `F & { cancel: () => void `.

```js
function rafThrottle(fn) {
  let frame = null;
  let lastArgs;
  function throttled(...args) {
    lastArgs = args;
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      fn(...lastArgs);
    });
  }
  throttled.cancel = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  };
  return throttled;
}
```

Example:

```js
window.addEventListener('pointermove', rafThrottle((e) => moveTooltip(e.clientX, e.clientY)));
```
