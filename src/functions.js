/**
 * Wait until calls stop for `wait` ms, then run once with the last
 * arguments. Ideal for search boxes and resize handlers. Comes with
 * `cancel()` and `flush()`.
 * @template {(...args: any[]) => void} F
 * @param {F} fn
 * @param {number} wait Milliseconds of quiet before running.
 * @returns {F & { cancel: () => void, flush: () => void }}
 * @example
 * const search = debounce((q) => console.log('search', q), 300);
 * input.addEventListener('input', (e) => search(e.target.value));
 */
export function debounce(fn, wait) {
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

/**
 * Run at most once every `wait` ms: right away on the first call, then once
 * more at the end of the window with the latest arguments. Good for scroll
 * and mousemove handlers.
 * @template {(...args: any[]) => void} F
 * @param {F} fn
 * @param {number} wait
 * @returns {F & { cancel: () => void }}
 * @example
 * window.addEventListener('scroll', throttle(updateProgressBar, 100));
 */
export function throttle(fn, wait) {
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

/**
 * Make a function that only runs the first time and then keeps returning
 * that first result. Good for one-time setup.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @returns {F}
 * @example
 * const init = once(() => Math.random());
 * init() === init() // => true
 */
export function once(fn) {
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

/**
 * Cache results by argument. The cache key is the first argument by
 * default; pass `getKey` for several arguments. `maxSize` drops the oldest
 * entries so the cache cannot grow forever.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {{ getKey?: (...args: Parameters<F>) => unknown, maxSize?: number }} [options]
 * @returns {F & { cache: Map<unknown, ReturnType<F>> }}
 * @example
 * const slowSquare = (n) => n * n;
 * const fastSquare = memoize(slowSquare);
 * fastSquare(9) // => 81
 */
export function memoize(fn, { getKey = (first) => first, maxSize = Infinity } = {}) {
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

/**
 * Chain functions left to right: the output of each is the input of the next.
 * @param {...((value: any) => any)} fns
 * @returns {(value: any) => any}
 * @example
 * pipe((s) => s.trim(), (s) => s.toUpperCase())('  cod  ') // => 'COD'
 */
export function pipe(...fns) {
  return (value) => fns.reduce((acc, fn) => fn(acc), value);
}

/**
 * Turn a function of several arguments into a chain of calls, each taking
 * one or more arguments, until all are given.
 * @param {(...args: any[]) => any} fn
 * @returns {(...args: any[]) => any}
 * @example
 * const addTax = curry((rate, amount) => amount * (1 + rate));
 * addTax(0.18)(1000) // => 1180
 */
export function curry(fn) {
  return function curried(...args) {
    return args.length >= fn.length ? fn.apply(this, args) : (...more) => curried.apply(this, [...args, ...more]);
  };
}

/**
 * Throttle to one call per animation frame, for smooth scroll, drag and
 * pointer handlers. The latest arguments win.
 * @template {(...args: any[]) => void} F
 * @param {F} fn
 * @returns {F & { cancel: () => void }}
 * @example
 * window.addEventListener('pointermove', rafThrottle((e) => moveTooltip(e.clientX, e.clientY)));
 */
export function rafThrottle(fn) {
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
