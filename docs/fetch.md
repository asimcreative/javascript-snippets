# Fetch and HTTP snippets

fetch with timeout and retry (Retry-After aware), JSON helpers with useful errors, pagination and a tiny API client. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/fetch.test.js`](../tests/fetch.test.js).

Source: [`src/fetch.js`](../src/fetch.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#fetch)

| Snippet | What it does |
| --- | --- |
| [`fetchWithTimeout`](#fetchwithtimeout) | `fetch` that gives up after `timeout` ms. |
| [`parseRetryAfter`](#parseretryafter) | Read a `Retry-After` header (seconds or an HTTP date) as milliseconds. |
| [`fetchWithRetry`](#fetchwithretry) | `fetch` with retries for network errors, timeouts and the status codes that are worth retrying (408, 425, 429, 500, 502, 503, 504). |
| [`fetchJSON`](#fetchjson) | GET JSON and throw a helpful error for non-2xx responses. |
| [`postJSON`](#postjson) | Send JSON with POST (or another method) and read the JSON reply. |
| [`fetchAllPages`](#fetchallpages) | Collect every page of a paginated API. |
| [`createApiClient`](#createapiclient) | A tiny API client with a base URL, default headers (such as an auth token) and JSON in and out. |

## fetchWithTimeout

`fetch` that gives up after `timeout` ms. Combines with your own `signal`, so a user can still cancel the request.

| Parameter | Type | Notes |
| --- | --- | --- |
| `url` | `RequestInfo \| URL` |  |
| `options` | `RequestInit & { timeout?: number }` | Optional. |

Returns `Promise<Response>`.

```js
function fetchWithTimeout(url, { timeout = 10000, signal, ...init } = {}) {
  const timeoutSignal = AbortSignal.timeout(timeout);
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  return fetch(url, { ...init, signal: combined });
}
```

Example:

```js
const res = await fetchWithTimeout('/api/products', { timeout: 5000 });
```

## parseRetryAfter

Read a `Retry-After` header (seconds or an HTTP date) as milliseconds. Returns `null` when the header is missing or invalid.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string \| null` |  |
| `now` | `number` | Optional, default `Date.now()`. |

Returns `number | null`.

```js
function parseRetryAfter(value, now = Date.now()) {
  if (value == null || value.trim() === '') return null;
  if (/^\d+$/.test(value.trim())) return Number(value) * 1000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(date - now, 0);
}
```

Example:

```js
parseRetryAfter('120') // => 120000
parseRetryAfter('nonsense') // => null
```

## fetchWithRetry

`fetch` with retries for network errors, timeouts and the status codes that are worth retrying (408, 425, 429, 500, 502, 503, 504). Uses exponential backoff with jitter and honours `Retry-After`. Only retries safe methods unless you pass `retryUnsafe: true`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `url` | `RequestInfo \| URL` |  |
| `options` | `RequestInit & { retries?: number, delay?: number, maxDelay?: number, timeout?: number, retryUnsafe?: boolean, onRetry?: (info: { attempt: number, wait: number, error?: unknown, response?: Response }) => void }` | Optional. |

Returns `Promise<Response>`.

```js
async function fetchWithRetry(url, options = {}) {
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
```

Example:

```js
const res = await fetchWithRetry('/api/rates', { retries: 3, timeout: 4000 });
```

## fetchJSON

GET JSON and throw a helpful error for non-2xx responses. The error has `status` and the parsed error `body` from the server.

| Parameter | Type | Notes |
| --- | --- | --- |
| `url` | `RequestInfo \| URL` |  |
| `init` | `RequestInit` | Optional. |

Returns `Promise<any>`.

```js
async function fetchJSON(url, init = {}) {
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
```

Example:

```js
const products = await fetchJSON('/api/products?category=shoes');
```

## postJSON

Send JSON with POST (or another method) and read the JSON reply. Throws for non-2xx responses with `status` and `body` on the error.

| Parameter | Type | Notes |
| --- | --- | --- |
| `url` | `RequestInfo \| URL` |  |
| `data` | `unknown` |  |
| `init` | `RequestInit` | Optional. |

Returns `Promise<any>`.

```js
async function postJSON(url, data, init = {}) {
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
```

Example:

```js
const order = await postJSON('/api/orders', { items, payment: 'cod' });
```

## fetchAllPages

Collect every page of a paginated API. You tell it how to find the items and the next page URL in each response.

| Parameter | Type | Notes |
| --- | --- | --- |
| `firstUrl` | `string` |  |
| `options` | `{ getItems: (body: any) => T[], getNext: (body: any, response: Response) => string \| null \| undefined, maxPages?: number, init?: RequestInit }` |  |

Returns `Promise<T[]>`.

```js
async function fetchAllPages(firstUrl, { getItems, getNext, maxPages = 100, init } = {}) {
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
```

Example:

```js
const all = await fetchAllPages('/api/orders?page=1', {
  getItems: (body) => body.data,
  getNext: (body) => body.links.next,
});
```

## createApiClient

A tiny API client with a base URL, default headers (such as an auth token) and JSON in and out.

| Parameter | Type | Notes |
| --- | --- | --- |
| `baseUrl` | `string` |  |
| `options` | `{ headers?: Record<string, string> \| (() => Record<string, string>) }` | Optional. |

Returns `{ get: (path: string, init?: RequestInit) => Promise<any>, post: (path: string, data?: unknown) => Promise<any>, put: (path: string, data?: unknown) => Promise<any>, patch: (path: string, data?: unknown) => Promise<any>, delete: (path: string) => Promise<any> `.

```js
function createApiClient(baseUrl, { headers = {} } = {}) {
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
```

Example:

```js
const api = createApiClient('https://api.example.com/v1/', { headers: () => ({ Authorization: `Bearer ${token}` }) });
const me = await api.get('me');
```
