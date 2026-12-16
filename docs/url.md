# URLs snippets

Query strings in and out, URL building, open redirect checks and WhatsApp click-to-chat links. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/url.test.js`](../tests/url.test.js).

Source: [`src/url.js`](../src/url.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#url)

| Snippet | What it does |
| --- | --- |
| [`parseQuery`](#parsequery) | Read a query string into an object. |
| [`toQueryString`](#toquerystring) | Build a query string from an object. |
| [`updateQuery`](#updatequery) | Return a URL with some query parameters set or removed (`null` removes), keeping the rest. |
| [`buildUrl`](#buildurl) | Join a base URL, a path and query parameters without double slashes. |
| [`isAbsoluteUrl`](#isabsoluteurl) | Check whether a string is an absolute URL (has a scheme like `https:`) or a protocol-relative one (`//cdn.example.com`). |
| [`getDomain`](#getdomain) | Get the domain of a URL without `www.`, for showing link sources. |
| [`isSafeRedirect`](#issaferedirect) | Check that a `?next=` or `?redirect=` value is safe to send a user to after login: it must stay on your own site. |
| [`whatsappLink`](#whatsapplink) | Make a WhatsApp click-to-chat link with a ready message. |

## parseQuery

Read a query string into an object. Repeated keys become arrays.

| Parameter | Type | Notes |
| --- | --- | --- |
| `search` | `string` | A query string or a full URL. Optional, default `location.search`. |

Returns `Record<string, string | string[]>`.

```js
function parseQuery(search = globalThis.location?.search ?? '') {
  const query = search.includes('?') ? search.slice(search.indexOf('?') + 1) : search;
  const out = {};
  for (const [key, value] of new URLSearchParams(query.split('#')[0])) {
    if (key in out) out[key] = [].concat(out[key], value);
    else out[key] = value;
  }
  return out;
}
```

Example:

```js
parseQuery('?q=kurta&size=M&size=L') // => { q: 'kurta', size: ['M', 'L'] }
```

## toQueryString

Build a query string from an object. Skips `null` and `undefined`, repeats keys for arrays, and encodes everything safely.

| Parameter | Type | Notes |
| --- | --- | --- |
| `params` | `Record<string, unknown>` |  |

Returns `string`.

```js
function toQueryString(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value == null) continue;
    for (const item of [].concat(value)) {
      if (item != null) search.append(key, String(item));
    }
  }
  return search.toString();
}
```

Example:

```js
toQueryString({ q: 'shalwar kameez', size: ['M', 'L'], page: null }) // => 'q=shalwar+kameez&size=M&size=L'
```

## updateQuery

Return a URL with some query parameters set or removed (`null` removes), keeping the rest. Relative URLs stay relative.

| Parameter | Type | Notes |
| --- | --- | --- |
| `url` | `string` |  |
| `changes` | `Record<string, string \| number \| boolean \| null \| undefined>` |  |

Returns `string`.

```js
function updateQuery(url, changes) {
  const isAbsolute = /^[a-z][a-z\d+.-]*:/i.test(url);
  const u = new URL(url, 'http://relative.invalid');
  for (const [key, value] of Object.entries(changes)) {
    if (value == null) u.searchParams.delete(key);
    else u.searchParams.set(key, String(value));
  }
  return isAbsolute ? u.href : u.pathname + u.search + u.hash;
}
```

Example:

```js
updateQuery('/shop?page=2&sort=new', { page: 3, sort: null }) // => '/shop?page=3'
```

## buildUrl

Join a base URL, a path and query parameters without double slashes.

| Parameter | Type | Notes |
| --- | --- | --- |
| `base` | `string` |  |
| `path` | `string` |  |
| `params` | `Record<string, unknown>` | Optional. |

Returns `string`.

```js
function buildUrl(base, path, params = {}) {
  const url = new URL(path.replace(/^\/+/, ''), base.endsWith('/') ? base : `${base}/`);
  for (const [key, value] of Object.entries(params)) {
    if (value != null) url.searchParams.set(key, String(value));
  }
  return url.href;
}
```

Example:

```js
buildUrl('https://api.example.com/v1/', '/orders', { status: 'cod' }) // => 'https://api.example.com/v1/orders?status=cod'
```

## isAbsoluteUrl

Check whether a string is an absolute URL (has a scheme like `https:`) or a protocol-relative one (`//cdn.example.com`).

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isAbsoluteUrl(value) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value);
}
```

Example:

```js
isAbsoluteUrl('https://example.com') // => true
isAbsoluteUrl('/checkout') // => false
```

## getDomain

Get the domain of a URL without `www.`, for showing link sources.

| Parameter | Type | Notes |
| --- | --- | --- |
| `url` | `string` |  |

Returns `string`.

```js
function getDomain(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}
```

Example:

```js
getDomain('https://www.daraz.pk/products/123') // => 'daraz.pk'
```

## isSafeRedirect

Check that a `?next=` or `?redirect=` value is safe to send a user to after login: it must stay on your own site. Blocks open redirects like `//evil.com` and `https://evil.com`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `target` | `string` |  |
| `origin` | `string` | Optional, default `location.origin`. |

Returns `boolean`.

```js
function isSafeRedirect(target, origin = globalThis.location?.origin) {
  if (typeof target !== 'string' || /[\\\u0000-\u001f]/.test(target)) return false;
  try {
    return new URL(target, origin).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}
```

Example:

```js
isSafeRedirect('/account/orders', 'https://shop.example.com') // => true
isSafeRedirect('//evil.example', 'https://shop.example.com') // => false
```

## whatsappLink

Make a WhatsApp click-to-chat link with a ready message. Pakistani numbers like `0300 1234567` are turned into the international `92...` form that wa.me needs.

| Parameter | Type | Notes |
| --- | --- | --- |
| `phone` | `string` |  |
| `message` | `string` | Optional, default `''`. |

Returns `string`.

```js
function whatsappLink(phone, message = '') {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = `92${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('3')) digits = `92${digits}`;
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}
```

Example:

```js
whatsappLink('0300 1234567', 'Is this in stock?') // => 'https://wa.me/923001234567?text=Is%20this%20in%20stock%3F'
```
