/**
 * `fetch` that gives up after `timeout` ms. Combines with your own
 * `signal`, so a user can still cancel the request.
 * @param {RequestInfo | URL} url
 * @param {RequestInit & { timeout?: number }} [options]
 * @returns {Promise<Response>}
 * @example
 * const res = await fetchWithTimeout('/api/products', { timeout: 5000 });
 */
export function fetchWithTimeout(url, { timeout = 10000, signal, ...init } = {}) {
  const timeoutSignal = AbortSignal.timeout(timeout);
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  return fetch(url, { ...init, signal: combined });
}

/**
 * Read a `Retry-After` header (seconds or an HTTP date) as milliseconds.
 * Returns `null` when the header is missing or invalid.
 * @param {string | null} value
 * @param {number} [now=Date.now()]
 * @returns {number | null}
 * @example
 * parseRetryAfter('120') // => 120000
 * parseRetryAfter('nonsense') // => null
 */
export function parseRetryAfter(value, now = Date.now()) {
  if (value == null || value.trim() === '') return null;
  if (/^\d+$/.test(value.trim())) return Number(value) * 1000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(date - now, 0);
}

/**
 * `fetch` with retries for network errors, timeouts and the status codes
 * that are worth retrying (408, 425, 429, 500, 502, 503, 504). Uses
 * exponential backoff with jitter and honours `Retry-After`. Only retries
 * safe methods unless you pass `retryUnsafe: true`.
 * @param {RequestInfo | URL} url
 * @param {RequestInit & { retries?: number, delay?: number, maxDelay?: number, timeout?: number, retryUnsafe?: boolean, onRetry?: (info: { attempt: number, wait: number, error?: unknown, response?: Response }) => void }} [options]
 * @returns {Promise<Response>}
 * @example
 * const res = await fetchWithRetry('/api/rates', { retries: 3, timeout: 4000 });
 */
export async function fetchWithRetry(url, options = {}) {
  const { retries = 3, delay = 500, maxDelay = 15000, timeout = 10000, retryUnsafe = false, onRetry, signal, ...init } = options;
  const method = (init.method ?? 'GET').toUpperCase();
  const canRetry = retryUnsafe || ['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE'].includes(method);
  const retryStatuses = new Set([408, 425, 429, 500, 502, 503, 504]);

  for (let attempt = 1; ; attempt++) {
    let response;
    let error;
    try {
      const timeoutSignal = AbortSignal.timeout(timeout);
      response = await fetch(url, { ...init, signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal });
      if (!retryStatuses.has(response.status)) return response;
    } catch (e) {
      if (signal?.aborted) throw e;
      error = e;
    }
    if (!canRetry || attempt > retries) {
      if (response) return response;
      throw error;
    }
    let wait = Math.min(delay * 2 ** (attempt - 1), maxDelay);
    wait = wait / 2 + Math.random() * (wait / 2);
    const header = response?.headers.get('retry-after');
    if (header != null) {
      const seconds = /^\d+$/.test(header.trim()) ? Number(header) * 1000 : Date.parse(header) - Date.now();
      if (Number.isFinite(seconds)) wait = Math.min(Math.max(seconds, 0), maxDelay);
    }
    onRetry?.({ attempt, wait, error, response });
    await response?.body?.cancel();
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}

/**
 * GET JSON and throw a helpful error for non-2xx responses. The error has
 * `status` and the parsed error `body` from the server.
 * @param {RequestInfo | URL} url
 * @param {RequestInit} [init]
 * @returns {Promise<any>}
 * @example
 * const products = await fetchJSON('/api/products?category=shoes');
 */
export async function fetchJSON(url, init = {}) {
  // Headers accepts an object, an array of pairs or another Headers; spreading would lose the last two.
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  const response = await fetch(url, { ...init, headers });
  const text = await response.text();
  let body = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // Not JSON: keep the text so the caller can still read it.
  }
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status} ${response.statusText}`.trim());
    error.name = 'HttpError';
    Object.assign(error, { status: response.status, body });
    throw error;
  }
  return body;
}

/**
 * Send JSON with POST (or another method) and read the JSON reply. Throws
 * for non-2xx responses with `status` and `body` on the error.
 * @param {RequestInfo | URL} url
 * @param {unknown} data
 * @param {RequestInit} [init]
 * @returns {Promise<any>}
 * @example
 * const order = await postJSON('/api/orders', { items, payment: 'cod' });
 */
export async function postJSON(url, data, init = {}) {
  const headers = new Headers(init.headers);
  for (const name of ['Content-Type', 'Accept']) {
    if (!headers.has(name)) headers.set(name, 'application/json');
  }
  const response = await fetch(url, { method: 'POST', ...init, headers, body: JSON.stringify(data) });
  const text = await response.text();
  let body = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // Keep the raw text.
  }
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status} ${response.statusText}`.trim());
    error.name = 'HttpError';
    Object.assign(error, { status: response.status, body });
    throw error;
  }
  return body;
}

/**
 * Collect every page of a paginated API. You tell it how to find the items
 * and the next page URL in each response.
 * @template T
 * @param {string} firstUrl
 * @param {{ getItems: (body: any) => T[], getNext: (body: any, response: Response) => string | null | undefined, maxPages?: number, init?: RequestInit }} options
 * @returns {Promise<T[]>}
 * @example
 * const all = await fetchAllPages('/api/orders?page=1', {
 *   getItems: (body) => body.data,
 *   getNext: (body) => body.links.next,
 * });
 */
export async function fetchAllPages(firstUrl, { getItems, getNext, maxPages = 100, init } = {}) {
  const items = [];
  let url = firstUrl;
  for (let page = 0; url && page < maxPages; page++) {
    const response = await fetch(url, init);
    if (!response.ok) throw new Error(`HTTP ${response.status} on ${url}`);
    const body = await response.json();
    items.push(...getItems(body));
    const next = getNext(body, response);
    url = next ? new URL(next, url).href : null;
  }
  return items;
}

/**
 * A tiny API client with a base URL, default headers (such as an auth
 * token) and JSON in and out.
 * @param {string} baseUrl
 * @param {{ headers?: Record<string, string> | (() => Record<string, string>) }} [options]
 * @returns {{ get: (path: string, init?: RequestInit) => Promise<any>, post: (path: string, data?: unknown) => Promise<any>, put: (path: string, data?: unknown) => Promise<any>, patch: (path: string, data?: unknown) => Promise<any>, delete: (path: string) => Promise<any> }}
 * @example
 * const api = createApiClient('https://api.example.com/v1/', { headers: () => ({ Authorization: `Bearer ${token}` }) });
 * const me = await api.get('me');
 */
export function createApiClient(baseUrl, { headers = {} } = {}) {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  async function request(method, path, data, init = {}) {
    // Later sources win: JSON defaults, then the client's headers, then this request's.
    const merged = new Headers({ Accept: 'application/json' });
    if (data !== undefined) merged.set('Content-Type', 'application/json');
    for (const source of [typeof headers === 'function' ? headers() : headers, init.headers]) {
      new Headers(source).forEach((value, name) => merged.set(name, value));
    }
    const response = await fetch(new URL(path.replace(/^\//, ''), base), {
      ...init,
      method,
      headers: merged,
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
    const text = await response.text();
    let body = text;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      // Keep the raw text.
    }
    if (!response.ok) {
      throw Object.assign(new Error(`HTTP ${response.status} on ${method} ${path}`), { name: 'HttpError', status: response.status, body });
    }
    return body;
  }
  return {
    get: (path, init) => request('GET', path, undefined, init),
    post: (path, data) => request('POST', path, data),
    put: (path, data) => request('PUT', path, data),
    patch: (path, data) => request('PATCH', path, data),
    delete: (path) => request('DELETE', path),
  };
}
