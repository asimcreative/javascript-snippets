/**
 * Read a query string into an object. Repeated keys become arrays.
 * @param {string} [search=location.search] A query string or a full URL.
 * @returns {Record<string, string | string[]>}
 * @example
 * parseQuery('?q=kurta&size=M&size=L') // => { q: 'kurta', size: ['M', 'L'] }
 */
export function parseQuery(search = globalThis.location?.search ?? '') {
  const query = search.includes('?') ? search.slice(search.indexOf('?') + 1) : search;
  const out = {};
  for (const [key, value] of new URLSearchParams(query.split('#')[0])) {
    if (key in out) out[key] = [].concat(out[key], value);
    else out[key] = value;
  }
  return out;
}

/**
 * Build a query string from an object. Skips `null` and `undefined`,
 * repeats keys for arrays, and encodes everything safely.
 * @param {Record<string, unknown>} params
 * @returns {string}
 * @example
 * toQueryString({ q: 'shalwar kameez', size: ['M', 'L'], page: null }) // => 'q=shalwar+kameez&size=M&size=L'
 */
export function toQueryString(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value == null) continue;
    for (const item of [].concat(value)) {
      if (item != null) search.append(key, String(item));
    }
  }
  return search.toString();
}

/**
 * Return a URL with some query parameters set or removed (`null` removes),
 * keeping the rest. Relative URLs stay relative.
 * @param {string} url
 * @param {Record<string, string | number | boolean | null | undefined>} changes
 * @returns {string}
 * @example
 * updateQuery('/shop?page=2&sort=new', { page: 3, sort: null }) // => '/shop?page=3'
 */
export function updateQuery(url, changes) {
  const isAbsolute = /^[a-z][a-z\d+.-]*:/i.test(url);
  const u = new URL(url, 'http://relative.invalid');
  for (const [key, value] of Object.entries(changes)) {
    if (value == null) u.searchParams.delete(key);
    else u.searchParams.set(key, String(value));
  }
  return isAbsolute ? u.href : u.pathname + u.search + u.hash;
}

/**
 * Join a base URL, a path and query parameters without double slashes.
 * @param {string} base
 * @param {string} path
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 * @example
 * buildUrl('https://api.example.com/v1/', '/orders', { status: 'cod' }) // => 'https://api.example.com/v1/orders?status=cod'
 */
export function buildUrl(base, path, params = {}) {
  const url = new URL(path.replace(/^\/+/, ''), base.endsWith('/') ? base : `${base}/`);
  for (const [key, value] of Object.entries(params)) {
    if (value != null) url.searchParams.set(key, String(value));
  }
  return url.href;
}

/**
 * Check whether a string is an absolute URL (has a scheme like `https:`)
 * or a protocol-relative one (`//cdn.example.com`).
 * @param {string} value
 * @returns {boolean}
 * @example
 * isAbsoluteUrl('https://example.com') // => true
 * isAbsoluteUrl('/checkout') // => false
 */
export function isAbsoluteUrl(value) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value);
}

/**
 * Get the domain of a URL without `www.`, for showing link sources.
 * @param {string} url
 * @returns {string}
 * @example
 * getDomain('https://www.daraz.pk/products/123') // => 'daraz.pk'
 */
export function getDomain(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

/**
 * Check that a `?next=` or `?redirect=` value is safe to send a user to
 * after login: it must stay on your own site. Blocks open redirects like
 * `//evil.com` and `https://evil.com`.
 * @param {string} target
 * @param {string} [origin=location.origin]
 * @returns {boolean}
 * @example
 * isSafeRedirect('/account/orders', 'https://shop.example.com') // => true
 * isSafeRedirect('//evil.example', 'https://shop.example.com') // => false
 */
export function isSafeRedirect(target, origin = globalThis.location?.origin) {
  if (typeof target !== 'string' || /[\\\u0000-\u001f]/.test(target)) return false;
  try {
    return new URL(target, origin).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}

/**
 * Make a WhatsApp click-to-chat link with a ready message. Pakistani
 * numbers like `0300 1234567` are turned into the international `92...`
 * form that wa.me needs.
 * @param {string} phone
 * @param {string} [message='']
 * @returns {string}
 * @example
 * whatsappLink('0300 1234567', 'Is this in stock?') // => 'https://wa.me/923001234567?text=Is%20this%20in%20stock%3F'
 */
export function whatsappLink(phone, message = '') {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = `92${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('3')) digits = `92${digits}`;
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}
