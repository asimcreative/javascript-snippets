# Storage and cookies snippets

localStorage that never throws, values that expire, cleanup by prefix and safe cookies. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/storage.test.js`](../tests/storage.test.js).

Source: [`src/storage.js`](../src/storage.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#storage)

| Snippet | What it does |
| --- | --- |
| [`readJSON`](#readjson) | Read JSON from `localStorage` (or `sessionStorage`) with a fallback. |
| [`writeJSON`](#writejson) | Save a value as JSON. |
| [`setWithExpiry`](#setwithexpiry) | Save a value that expires after `ttl` milliseconds, like a cache entry or a "don't show this popup again today" flag. |
| [`getWithExpiry`](#getwithexpiry) | Read a value saved with `setWithExpiry`. |
| [`removeByPrefix`](#removebyprefix) | Remove every key that starts with a prefix, for example all keys your app saved, on logout. |
| [`isStorageAvailable`](#isstorageavailable) | Check that storage really works. |
| [`getCookie`](#getcookie) | Read a cookie by name. |
| [`setCookie`](#setcookie) | Set a cookie with safe defaults: `path=/`, `SameSite=Lax`, and `Secure` on HTTPS. |

## readJSON

Read JSON from `localStorage` (or `sessionStorage`) with a fallback. Never throws: bad JSON, a missing key or blocked storage all return the fallback.

| Parameter | Type | Notes |
| --- | --- | --- |
| `key` | `string` |  |
| `fallback` | `T` |  |
| `storage` | `Storage` | Optional, default `localStorage`. |

Returns `T`.

```js
function readJSON(key, fallback, storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
```

Example:

```js
const cart = readJSON('cart', []);
```

## writeJSON

Save a value as JSON. Returns `false` instead of throwing when storage is full or blocked (private mode, disabled cookies).

| Parameter | Type | Notes |
| --- | --- | --- |
| `key` | `string` |  |
| `value` | `unknown` |  |
| `storage` | `Storage` | Optional, default `localStorage`. |

Returns `boolean`.

```js
function writeJSON(key, value, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
```

Example:

```js
writeJSON('cart', [{ sku: 'KRT-01', qty: 2 }]);
```

## setWithExpiry

Save a value that expires after `ttl` milliseconds, like a cache entry or a "don't show this popup again today" flag.

| Parameter | Type | Notes |
| --- | --- | --- |
| `key` | `string` |  |
| `value` | `unknown` |  |
| `ttl` | `number` | Milliseconds until it expires. |
| `storage` | `Storage` | Optional, default `localStorage`. |

Returns `boolean`.

```js
function setWithExpiry(key, value, ttl, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify({ value, expires: Date.now() + ttl }));
    return true;
  } catch {
    return false;
  }
}
```

Example:

```js
setWithExpiry('promo-dismissed', true, 24 * 60 * 60 * 1000);
```

## getWithExpiry

Read a value saved with `setWithExpiry`. Expired entries are removed and the fallback is returned.

| Parameter | Type | Notes |
| --- | --- | --- |
| `key` | `string` |  |
| `fallback` | `T` | Optional, default `null`. |
| `storage` | `Storage` | Optional, default `localStorage`. |

Returns `T`.

```js
function getWithExpiry(key, fallback = null, storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    const { value, expires } = JSON.parse(raw);
    if (typeof expires !== 'number' || Date.now() >= expires) {
      storage.removeItem(key);
      return fallback;
    }
    return value;
  } catch {
    return fallback;
  }
}
```

Example:

```js
if (!getWithExpiry('promo-dismissed', false)) showPromo();
```

## removeByPrefix

Remove every key that starts with a prefix, for example all keys your app saved, on logout.

| Parameter | Type | Notes |
| --- | --- | --- |
| `prefix` | `string` |  |
| `storage` | `Storage` | Optional, default `localStorage`. |

Returns `number`.

```js
function removeByPrefix(prefix, storage = globalThis.localStorage) {
  const keys = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(prefix)) keys.push(key);
  }
  keys.forEach((key) => storage.removeItem(key));
  return keys.length;
}
```

Example:

```js
removeByPrefix('myshop:'); // 3
```

## isStorageAvailable

Check that storage really works. Some browsers expose `localStorage` but throw on write (Safari private mode, blocked cookies, full quota).

| Parameter | Type | Notes |
| --- | --- | --- |
| `type` | `'localStorage' \| 'sessionStorage'` | Optional, default `'localStorage'`. |

Returns `boolean`.

```js
function isStorageAvailable(type = 'localStorage') {
  try {
    const storage = globalThis[type];
    const probe = '__storage_probe__';
    storage.setItem(probe, probe);
    storage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}
```

Example:

```js
if (!isStorageAvailable()) showNotice('Your cart will not be saved');
```

## getCookie

Read a cookie by name. Returns `null` when it is not set. A cookie that is not valid percent-encoding (another script's `sale=50%`) is read as it is.

| Parameter | Type | Notes |
| --- | --- | --- |
| `name` | `string` |  |

Returns `string | null`.

```js
function getCookie(name) {
  const decode = (text) => {
    try {
      return decodeURIComponent(text);
    } catch {
      return text;
    }
  };
  for (const part of document.cookie.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    if (decode(part.slice(0, index).trim()) === name) return decode(part.slice(index + 1).trim());
  }
  return null;
}
```

Example:

```js
const lang = getCookie('lang') ?? 'en';
```

## setCookie

Set a cookie with safe defaults: `path=/`, `SameSite=Lax`, and `Secure` on HTTPS. Pass `days` to keep it, or a negative number to delete it.

| Parameter | Type | Notes |
| --- | --- | --- |
| `name` | `string` |  |
| `value` | `string` |  |
| `options` | `{ days?: number, path?: string, sameSite?: 'Lax' \| 'Strict' \| 'None', secure?: boolean, domain?: string }` | Optional. |

Returns `void`.

```js
function setCookie(name, value, options = {}) {
  const { days, path = '/', sameSite = 'Lax', secure = globalThis.location?.protocol === 'https:', domain } = options;
  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=${path}; SameSite=${sameSite}`;
  if (days !== undefined) cookie += `; max-age=${Math.round(days * 86400)}`;
  if (domain) cookie += `; domain=${domain}`;
  if (secure || sameSite === 'None') cookie += '; Secure';
  document.cookie = cookie;
}
```

Example:

```js
setCookie('lang', 'ur', { days: 365 });
setCookie('lang', '', { days: -1 }); // delete
```
