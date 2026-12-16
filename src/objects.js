/**
 * Make a new object with only the listed keys.
 * @template {object} T
 * @template {keyof T} K
 * @param {T} obj
 * @param {K[]} keys
 * @returns {Pick<T, K>}
 * @example
 * pick({ id: 1, name: 'Ali', password: 'x' }, ['id', 'name']) // => { id: 1, name: 'Ali' }
 */
export function pick(obj, keys) {
  const out = {};
  for (const key of keys) {
    if (Object.hasOwn(obj, key)) out[key] = obj[key];
  }
  return out;
}

/**
 * Make a new object without the listed keys, for example to drop secrets
 * before logging or sending data.
 * @template {object} T
 * @template {keyof T} K
 * @param {T} obj
 * @param {K[]} keys
 * @returns {Omit<T, K>}
 * @example
 * omit({ id: 1, name: 'Ali', password: 'x' }, ['password']) // => { id: 1, name: 'Ali' }
 */
export function omit(obj, keys) {
  const drop = new Set(keys);
  return Object.fromEntries(Object.entries(obj).filter(([key]) => !drop.has(key)));
}

/**
 * Read a nested value with a dotted path such as `user.address.city` or
 * `items.0.price`. Returns the fallback when any step is missing.
 * @param {object} obj
 * @param {string | (string | number)[]} path
 * @param {unknown} [fallback]
 * @returns {unknown}
 * @example
 * getPath({ user: { city: 'Karachi' } }, 'user.city') // => 'Karachi'
 * getPath({ items: [{ price: 450 }] }, 'items.0.price') // => 450
 * getPath({}, 'a.b', 'none') // => 'none'
 */
export function getPath(obj, path, fallback = undefined) {
  const parts = Array.isArray(path) ? path : String(path).split('.');
  let current = obj;
  for (const part of parts) {
    if (current == null || !(part in Object(current))) return fallback;
    current = current[part];
  }
  return current === undefined ? fallback : current;
}

/**
 * Write a nested value with a dotted path, creating objects (or arrays for
 * numeric steps) on the way. Changes and returns the same object. Refuses
 * `__proto__`, `constructor` and `prototype` to block prototype pollution.
 * @template {object} T
 * @param {T} obj
 * @param {string | (string | number)[]} path
 * @param {unknown} value
 * @returns {T}
 * @example
 * setPath({}, 'user.address.city', 'Lahore') // => { user: { address: { city: 'Lahore' } } }
 * setPath({}, 'tags.0', 'new') // => { tags: ['new'] }
 */
export function setPath(obj, path, value) {
  const parts = Array.isArray(path) ? path.map(String) : String(path).split('.');
  if (parts.some((p) => p === '__proto__' || p === 'constructor' || p === 'prototype')) {
    throw new Error('Unsafe path');
  }
  let current = obj;
  parts.forEach((part, i) => {
    if (i === parts.length - 1) {
      current[part] = value;
      return;
    }
    if (current[part] === null || typeof current[part] !== 'object') {
      current[part] = /^\d+$/.test(parts[i + 1]) ? [] : {};
    }
    current = current[part];
  });
  return obj;
}

/**
 * Deep merge plain objects into a new object. Later sources win; arrays and
 * other values are replaced, not merged. Handy for default options.
 * @param {...object} sources
 * @returns {object}
 * @example
 * deepMerge({ a: { x: 1, y: 2 }, list: [1] }, { a: { y: 3 }, list: [2] })
 * // => { a: { x: 1, y: 3 }, list: [2] }
 */
export function deepMerge(...sources) {
  const isPlain = (v) => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
  const result = {};
  for (const source of sources) {
    for (const [key, value] of Object.entries(source ?? {})) {
      if (key === '__proto__') continue;
      result[key] = isPlain(value) && isPlain(result[key]) ? deepMerge(result[key], value) : value;
    }
  }
  return result;
}

/**
 * Compare two values deeply: primitives, arrays, plain objects, dates, maps
 * and sets.
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean}
 * @example
 * deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }) // => true
 * deepEqual({ a: 1 }, { a: '1' }) // => false
 */
export function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof Map || a instanceof Set) {
    if (a.size !== b.size) return false;
    if (a instanceof Set) return [...a].every((v) => b.has(v));
    return [...a].every(([k, v]) => b.has(k) && deepEqual(v, b.get(k)));
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}

/**
 * Check whether a value is "empty": `null`, `undefined`, an empty string,
 * array, map, set or object with no own keys.
 * @param {unknown} value
 * @returns {boolean}
 * @example
 * isEmpty({}) // => true
 * isEmpty([0]) // => false
 * isEmpty('  ') // => false
 */
export function isEmpty(value) {
  if (value == null) return true;
  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Change every value of an object with a function, keeping the keys.
 * @param {Record<string, unknown>} obj
 * @param {(value: unknown, key: string) => unknown} fn
 * @returns {Record<string, unknown>}
 * @example
 * mapValues({ shirt: 1500, cap: 600 }, (p) => p * 2) // => { shirt: 3000, cap: 1200 }
 */
export function mapValues(obj, fn) {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, fn(value, key)]));
}

/**
 * Flatten a nested object into one level with dotted keys. Useful for CSV
 * exports and form field names.
 * @param {object} obj
 * @param {string} [prefix='']
 * @returns {Record<string, unknown>}
 * @example
 * flattenObject({ a: { b: 1, c: { d: 2 } }, e: [1, 2] })
 * // => { 'a.b': 1, 'a.c.d': 2, e: [1, 2] }
 */
export function flattenObject(obj, prefix = '') {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      Object.assign(out, flattenObject(value, path));
    } else {
      out[path] = value;
    }
  }
  return out;
}

/**
 * Remove keys whose value is `null`, `undefined` or an empty string, for
 * example before building a query string.
 * @param {Record<string, unknown>} obj
 * @returns {Record<string, unknown>}
 * @example
 * compactObject({ q: 'shoes', page: null, sort: '', size: 0 }) // => { q: 'shoes', size: 0 }
 */
export function compactObject(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== null && value !== undefined && value !== ''),
  );
}
