import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import {
  fetchWithTimeout, parseRetryAfter, fetchWithRetry, fetchJSON, postJSON,
  fetchAllPages, createApiClient,
} from '../src/fetch.js';

// A real local HTTP server, so the snippets run against the real fetch.
let server;
let base;
const hits = new Map();

function count(key) {
  const n = (hits.get(key) ?? 0) + 1;
  hits.set(key, n);
  return n;
}

before(async () => {
  server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let body = '';
    for await (const chunk of req) body += chunk;
    const json = (status, data, headers = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
      res.end(JSON.stringify(data));
    };
    switch (url.pathname) {
      case '/slow':
        setTimeout(() => json(200, { ok: true }), 300);
        return;
      case '/flaky': {
        const n = count(`flaky-${url.searchParams.get('id')}`);
        return n < 3 ? json(503, { error: 'busy' }) : json(200, { attempt: n });
      }
      case '/limited': {
        const n = count(`limited-${url.searchParams.get('id')}`);
        return n < 2 ? json(429, {}, { 'Retry-After': '0' }) : json(200, { attempt: n });
      }
      case '/always-500':
        count(`500-${url.searchParams.get('id')}`);
        return json(500, { error: 'down' });
      case '/not-found':
        return json(404, { message: 'Order not found' });
      case '/text':
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        return res.end('plain words');
      case '/echo':
        return json(200, { method: req.method, headers: req.headers, body: body ? JSON.parse(body) : null });
      case '/invalid':
        return json(422, { errors: { phone: ['Invalid number'] } });
      case '/pages': {
        const page = Number(url.searchParams.get('page') ?? 1);
        return json(200, { data: [page * 10, page * 10 + 1], next: page < 3 ? `/pages?page=${page + 1}` : null });
      }
      case '/v1/me':
        return json(200, { auth: req.headers.authorization ?? null });
      case '/v1/items':
        return json(req.method === 'POST' ? 201 : 200, { method: req.method, body: body ? JSON.parse(body) : null });
      case '/v1/empty':
        res.writeHead(204);
        return res.end();
      default:
        return json(404, {});
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

test('fetchWithTimeout aborts slow requests and passes fast ones', async () => {
  await assert.rejects(fetchWithTimeout(`${base}/slow`, { timeout: 50 }), { name: 'TimeoutError' });
  const res = await fetchWithTimeout(`${base}/text`, { timeout: 2000 });
  assert.equal(await res.text(), 'plain words');
});

test('fetchWithTimeout still honours a user signal', async () => {
  const controller = new AbortController();
  const pending = fetchWithTimeout(`${base}/slow`, { timeout: 5000, signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});

test('parseRetryAfter reads seconds and dates', () => {
  assert.equal(parseRetryAfter('120'), 120000);
  assert.equal(parseRetryAfter(null), null);
  assert.equal(parseRetryAfter('nonsense'), null);
  const now = Date.parse('Wed, 16 Dec 2026 10:00:00 GMT');
  assert.equal(parseRetryAfter('Wed, 16 Dec 2026 10:00:30 GMT', now), 30000);
  assert.equal(parseRetryAfter('Wed, 16 Dec 2026 09:00:00 GMT', now), 0);
});

test('fetchWithRetry retries 503 until success', async () => {
  const seen = [];
  const res = await fetchWithRetry(`${base}/flaky?id=a`, { delay: 5, onRetry: (i) => seen.push(i.response.status) });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { attempt: 3 });
  assert.deepEqual(seen, [503, 503]);
});

test('fetchWithRetry honours Retry-After on 429', async () => {
  const res = await fetchWithRetry(`${base}/limited?id=a`, { delay: 5000 });
  assert.deepEqual(await res.json(), { attempt: 2 });
});

test('fetchWithRetry returns the last response when retries run out', async () => {
  const res = await fetchWithRetry(`${base}/always-500?id=a`, { retries: 2, delay: 1 });
  assert.equal(res.status, 500);
  assert.equal(hits.get('500-a'), 3);
});

test('fetchWithRetry does not retry POST by default or a 404', async () => {
  const res = await fetchWithRetry(`${base}/always-500?id=post`, { method: 'POST', delay: 1 });
  assert.equal(res.status, 500);
  assert.equal(hits.get('500-post'), 1);
  const missing = await fetchWithRetry(`${base}/not-found`, { delay: 1 });
  assert.equal(missing.status, 404);
});

test('fetchWithRetry retries timeouts and network errors, then throws', async () => {
  let retries = 0;
  await assert.rejects(
    fetchWithRetry(`${base}/slow`, { timeout: 30, retries: 1, delay: 1, onRetry: () => retries++ }),
    { name: 'TimeoutError' },
  );
  assert.equal(retries, 1);
  await assert.rejects(fetchWithRetry('http://127.0.0.1:1/', { retries: 1, delay: 1 }), TypeError);
});

test('fetchJSON parses JSON and throws with status and body', async () => {
  const echo = await fetchJSON(`${base}/echo`);
  assert.equal(echo.method, 'GET');
  assert.equal(echo.headers.accept, 'application/json');
  await assert.rejects(fetchJSON(`${base}/not-found`), (e) => {
    assert.equal(e.name, 'HttpError');
    assert.equal(e.status, 404);
    assert.deepEqual(e.body, { message: 'Order not found' });
    return true;
  });
  assert.equal(await fetchJSON(`${base}/text`), 'plain words');
});

test('postJSON sends JSON and surfaces validation errors', async () => {
  const echo = await postJSON(`${base}/echo`, { payment: 'cod' });
  assert.equal(echo.method, 'POST');
  assert.equal(echo.headers['content-type'], 'application/json');
  assert.deepEqual(echo.body, { payment: 'cod' });
  const put = await postJSON(`${base}/echo`, { a: 1 }, { method: 'PUT' });
  assert.equal(put.method, 'PUT');
  await assert.rejects(postJSON(`${base}/invalid`, {}), (e) => e.status === 422 && e.body.errors.phone[0] === 'Invalid number');
});

test('fetchAllPages follows relative next links', async () => {
  const items = await fetchAllPages(`${base}/pages?page=1`, { getItems: (b) => b.data, getNext: (b) => b.next });
  assert.deepEqual(items, [10, 11, 20, 21, 30, 31]);
  const capped = await fetchAllPages(`${base}/pages?page=1`, { getItems: (b) => b.data, getNext: (b) => b.next, maxPages: 2 });
  assert.equal(capped.length, 4);
  await assert.rejects(fetchAllPages(`${base}/not-found`, { getItems: () => [], getNext: () => null }), /HTTP 404/);
});

test('createApiClient joins paths, sends headers and JSON', async () => {
  let token = 'abc';
  const api = createApiClient(`${base}/v1`, { headers: () => ({ Authorization: `Bearer ${token}` }) });
  assert.deepEqual(await api.get('/me'), { auth: 'Bearer abc' });
  token = 'xyz';
  assert.deepEqual(await api.get('me'), { auth: 'Bearer xyz' });
  assert.deepEqual(await api.post('items', { name: 'Kurta' }), { method: 'POST', body: { name: 'Kurta' } });
  assert.equal((await api.patch('items', { a: 1 })).method, 'PATCH');
  assert.equal((await api.delete('items')).method, 'DELETE');
  assert.equal(await api.get('empty'), null);
  await assert.rejects(api.get('nothing-here'), (e) => e.status === 404);
});

test('fetchJSON and postJSON keep headers given as a Headers object or pairs', async () => {
  const asHeaders = await fetchJSON(`${base}/echo`, { headers: new Headers({ Authorization: 'Bearer t0ken' }) });
  assert.equal(asHeaders.headers.authorization, 'Bearer t0ken');
  assert.equal(asHeaders.headers.accept, 'application/json');

  const asPairs = await postJSON(`${base}/echo`, { a: 1 }, { headers: [['X-Request-Id', '42']] });
  assert.equal(asPairs.headers['x-request-id'], '42');
  assert.equal(asPairs.headers['content-type'], 'application/json');
  assert.deepEqual(asPairs.body, { a: 1 });
});

test('a caller header replaces the default whatever its letter case', async () => {
  const reply = await fetchJSON(`${base}/echo`, { headers: { accept: 'application/problem+json' } });
  assert.equal(reply.headers.accept, 'application/problem+json');
});

test('createApiClient accepts Headers objects and lets a request override the client', async () => {
  const api = createApiClient(base, { headers: () => new Headers({ Authorization: 'Bearer client', 'X-App': 'shop' }) });
  const reply = await api.get('echo', { headers: { authorization: 'Bearer request' } });
  assert.equal(reply.headers.authorization, 'Bearer request');
  assert.equal(reply.headers['x-app'], 'shop');
});
