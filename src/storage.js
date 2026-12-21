/**
 * Read JSON from `localStorage` (or `sessionStorage`) with a fallback.
 * Never throws: bad JSON, a missing key or blocked storage all return the
 * fallback.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @param {Storage} [storage=localStorage]
 * @returns {T}
 * @example
 * const cart = readJSON('cart', []);
 */
export function readJSON(key, fallback, storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Save a value as JSON. Returns `false` instead of throwing when storage is
 * full or blocked (private mode, disabled cookies).
 * @param {string} key
 * @param {unknown} value
 * @param {Storage} [storage=localStorage]
 * @returns {boolean}
 * @example
 * writeJSON('cart', [{ sku: 'KRT-01', qty: 2 }]);
 */
export function writeJSON(key, value, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Save a value that expires after `ttl` milliseconds, like a cache entry or
 * a "don't show this popup again today" flag.
 * @param {string} key
 * @param {unknown} value
 * @param {number} ttl Milliseconds until it expires.
 * @param {Storage} [storage=localStorage]
 * @returns {boolean}
 * @example
 * setWithExpiry('promo-dismissed', true, 24 * 60 * 60 * 1000);
 */
export function setWithExpiry(key, value, ttl, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify({ value, expires: Date.now() + ttl }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Read a value saved with `setWithExpiry`. Expired entries are removed and
 * the fallback is returned.
 * @template T
 * @param {string} key
 * @param {T} [fallback=null]
 * @param {Storage} [storage=localStorage]
 * @returns {T}
 * @example
 * if (!getWithExpiry('promo-dismissed', false)) showPromo();
 */
export function getWithExpiry(key, fallback = null, storage = globalThis.localStorage) {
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

/**
 * Remove every key that starts with a prefix, for example all keys your app
 * saved, on logout.
 * @param {string} prefix
 * @param {Storage} [storage=localStorage]
 * @returns {number} How many keys were removed.
 * @example
 * removeByPrefix('myshop:'); // 3
 */
export function removeByPrefix(prefix, storage = globalThis.localStorage) {
  const keys = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(prefix)) keys.push(key);
  }
  keys.forEach((key) => storage.removeItem(key));
  return keys.length;
}

/**
 * Check that storage really works. Some browsers expose `localStorage` but
 * throw on write (Safari private mode, blocked cookies, full quota).
 * @param {'localStorage' | 'sessionStorage'} [type='localStorage']
 * @returns {boolean}
 * @example
 * if (!isStorageAvailable()) showNotice('Your cart will not be saved');
 */
export function isStorageAvailable(type = 'localStorage') {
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

/**
 * Read a cookie by name. Returns `null` when it is not set. A cookie that is
 * not valid percent-encoding (another script's `sale=50%`) is read as it is.
 * @param {string} name
 * @returns {string | null}
 * @example
 * const lang = getCookie('lang') ?? 'en';
 */
export function getCookie(name) {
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

/**
 * Set a cookie with safe defaults: `path=/`, `SameSite=Lax`, and `Secure`
 * on HTTPS. Pass `days` to keep it, or a negative number to delete it.
 * @param {string} name
 * @param {string} value
 * @param {{ days?: number, path?: string, sameSite?: 'Lax' | 'Strict' | 'None', secure?: boolean, domain?: string }} [options]
 * @returns {void}
 * @example
 * setCookie('lang', 'ur', { days: 365 });
 * setCookie('lang', '', { days: -1 }); // delete
 */
export function setCookie(name, value, options = {}) {
  const { days, path = '/', sameSite = 'Lax', secure = globalThis.location?.protocol === 'https:', domain } = options;
  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=${path}; SameSite=${sameSite}`;
  if (days !== undefined) cookie += `; max-age=${Math.round(days * 86400)}`;
  if (domain) cookie += `; domain=${domain}`;
  if (secure || sameSite === 'None') cookie += '; Secure';
  document.cookie = cookie;
}
