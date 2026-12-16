/**
 * Wait for a number of milliseconds. Pass an `AbortSignal` to stop waiting
 * early (the promise then rejects with the abort reason).
 * @param {number} ms
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<void>}
 * @example
 * await sleep(500);
 */
export function sleep(ms, { signal } = {}) {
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

/**
 * Reject if a promise takes longer than `ms`. The error has the name
 * `TimeoutError`, like `AbortSignal.timeout()` uses.
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @param {string} [message]
 * @returns {Promise<T>}
 * @example
 * const data = await withTimeout(loadReport(), 5000);
 */
export function withTimeout(promise, ms, message = `Timed out after ${ms} ms`) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new DOMException(message, 'TimeoutError')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Retry an async function with exponential backoff and jitter. Decide which
 * errors are worth retrying with `shouldRetry`.
 * @template T
 * @param {(attempt: number) => Promise<T>} fn Receives the attempt number, starting at 1.
 * @param {{ retries?: number, delay?: number, maxDelay?: number, factor?: number, jitter?: boolean, shouldRetry?: (error: unknown, attempt: number) => boolean }} [options]
 * @returns {Promise<T>}
 * @example
 * const user = await retry(() => api.getUser(42), { retries: 3, delay: 500 });
 */
export async function retry(fn, options = {}) {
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

/**
 * Like `Promise.all(items.map(fn))` but with at most `limit` tasks running at
 * the same time. Results keep the input order. Great for uploading files or
 * calling a rate limited API.
 * @template T, R
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T, index: number) => Promise<R>} fn
 * @returns {Promise<R[]>}
 * @example
 * const pages = await mapLimit(urls, 3, (url) => fetch(url).then((r) => r.text()));
 */
export async function mapLimit(items, limit, fn) {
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

/**
 * Run async tasks one after another and collect the results.
 * @template T
 * @param {(() => Promise<T>)[]} tasks
 * @returns {Promise<T[]>}
 * @example
 * await series([() => migrate(), () => seed(), () => warmCache()]);
 */
export async function series(tasks) {
  const results = [];
  for (const task of tasks) results.push(await task());
  return results;
}

/**
 * Check a condition again and again until it returns something truthy, for
 * example until a payment status changes. Gives up after `timeout` ms.
 * @template T
 * @param {() => T | Promise<T>} check
 * @param {{ interval?: number, timeout?: number }} [options]
 * @returns {Promise<T>}
 * @example
 * const paid = await pollUntil(async () => (await getOrder(42)).status === 'paid', { interval: 2000 });
 */
export async function pollUntil(check, { interval = 1000, timeout = 30000 } = {}) {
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

/**
 * Share one in-flight promise between callers with the same key, so ten
 * components asking for the same data at once make one request.
 * @template {(...args: any[]) => Promise<any>} F
 * @param {F} fn
 * @param {(...args: Parameters<F>) => string} [getKey]
 * @returns {F}
 * @example
 * const getUser = dedupe((id) => fetch(`/api/users/${id}`).then((r) => r.json()));
 * await Promise.all([getUser(1), getUser(1)]); // one request
 */
export function dedupe(fn, getKey = (...args) => JSON.stringify(args)) {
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

/**
 * Turn a promise into a `[error, data]` pair so you can handle failures
 * without try/catch blocks.
 * @template T
 * @param {Promise<T>} promise
 * @returns {Promise<[unknown, undefined] | [null, T]>}
 * @example
 * const [error, user] = await toResult(getUser(42));
 * if (error) return showError(error);
 */
export async function toResult(promise) {
  try {
    return [null, await promise];
  } catch (error) {
    return [error ?? new Error('Rejected'), undefined];
  }
}

/**
 * A promise you can resolve or reject from outside. `Promise.withResolvers()`
 * does the same in newer runtimes; this works everywhere.
 * @template T
 * @returns {{ promise: Promise<T>, resolve: (value: T) => void, reject: (reason?: unknown) => void }}
 * @example
 * const ready = createDeferred();
 * socket.onopen = () => ready.resolve();
 * await ready.promise;
 */
export function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/**
 * Wait for all promises and split the results into values and errors.
 * @template T
 * @param {Promise<T>[]} promises
 * @returns {Promise<{ values: T[], errors: unknown[] }>}
 * @example
 * const { values, errors } = await settle(files.map(upload));
 * console.log(`${values.length} uploaded, ${errors.length} failed`);
 */
export async function settle(promises) {
  const results = await Promise.allSettled(promises);
  return {
    values: results.filter((r) => r.status === 'fulfilled').map((r) => r.value),
    errors: results.filter((r) => r.status === 'rejected').map((r) => r.reason),
  };
}
