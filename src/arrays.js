/**
 * Split an array into smaller arrays of a fixed size. The last chunk holds
 * whatever is left over.
 * @template T
 * @param {T[]} items
 * @param {number} size Items per chunk, a whole number of 1 or more.
 * @returns {T[][]}
 * @example
 * chunk([1, 2, 3, 4, 5], 2) // => [[1, 2], [3, 4], [5]]
 */
export function chunk(items, size) {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('size must be a whole number of 1 or more');
  }
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

/**
 * Remove duplicate values, keeping the first of each. Uses `Set`, so
 * `NaN` is treated as equal to itself and objects are compared by reference.
 * @template T
 * @param {T[]} items
 * @returns {T[]}
 * @example
 * unique([3, 1, 3, 2, 1]) // => [3, 1, 2]
 */
export function unique(items) {
  return [...new Set(items)];
}

/**
 * Remove duplicates by a key, such as an id or an email address. The first
 * item with each key wins.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => unknown} getKey
 * @returns {T[]}
 * @example
 * uniqueBy([{ id: 1, n: 'a' }, { id: 1, n: 'b' }, { id: 2, n: 'c' }], (x) => x.id)
 * // => [{ id: 1, n: 'a' }, { id: 2, n: 'c' }]
 */
export function uniqueBy(items, getKey) {
  const seen = new Set();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Group items into an object of arrays by a key. Works like
 * `Object.groupBy` but returns a plain object in every runtime.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => string} getKey
 * @returns {Record<string, T[]>}
 * @example
 * groupBy(['Lahore', 'Karachi', 'Larkana'], (c) => c[0])
 * // => { L: ['Lahore', 'Larkana'], K: ['Karachi'] }
 */
export function groupBy(items, getKey) {
  const groups = {};
  for (const item of items) {
    const key = getKey(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}

/**
 * Count how many items fall under each key.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => string} getKey
 * @returns {Record<string, number>}
 * @example
 * countBy(['paid', 'cod', 'cod', 'paid', 'cod'], (s) => s) // => { paid: 2, cod: 3 }
 */
export function countBy(items, getKey) {
  const counts = {};
  for (const item of items) {
    const key = getKey(item);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/**
 * Split an array in two: items that pass the test, and items that do not.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => boolean} test
 * @returns {[T[], T[]]}
 * @example
 * partition([1, 2, 3, 4, 5], (n) => n % 2 === 0) // => [[2, 4], [1, 3, 5]]
 */
export function partition(items, test) {
  const pass = [];
  const fail = [];
  for (const item of items) (test(item) ? pass : fail).push(item);
  return [pass, fail];
}

/**
 * Pair up items from several arrays by index. Stops at the shortest array.
 * @param {...unknown[]} arrays
 * @returns {unknown[][]}
 * @example
 * zip(['a', 'b', 'c'], [1, 2, 3]) // => [['a', 1], ['b', 2], ['c', 3]]
 */
export function zip(...arrays) {
  const length = Math.min(...arrays.map((a) => a.length));
  return Array.from({ length }, (_, i) => arrays.map((a) => a[i]));
}

/**
 * Make an array of numbers from `start` up to, but not including, `end`.
 * @param {number} start
 * @param {number} end
 * @param {number} [step=1] A positive or negative step, never 0.
 * @returns {number[]}
 * @example
 * range(0, 5) // => [0, 1, 2, 3, 4]
 * range(10, 0, -5) // => [10, 5]
 */
export function range(start, end, step = 1) {
  if (step === 0) throw new RangeError('step cannot be 0');
  const length = Math.max(Math.ceil((end - start) / step), 0);
  return Array.from({ length }, (_, i) => start + i * step);
}

/**
 * Shuffle a copy of an array with the Fisher-Yates algorithm. Pass your own
 * random function to get repeatable results in tests.
 * @template T
 * @param {T[]} items
 * @param {() => number} [random=Math.random] Returns a number in [0, 1).
 * @returns {T[]}
 * @example
 * shuffle([1, 2, 3, 4]) // [3, 1, 4, 2] (random)
 */
export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Items that are in the first array but not in the second.
 * @template T
 * @param {T[]} a
 * @param {T[]} b
 * @returns {T[]}
 * @example
 * difference([1, 2, 3, 4], [2, 4]) // => [1, 3]
 */
export function difference(a, b) {
  const other = new Set(b);
  return a.filter((item) => !other.has(item));
}

/**
 * Items that are in both arrays, without duplicates.
 * @template T
 * @param {T[]} a
 * @param {T[]} b
 * @returns {T[]}
 * @example
 * intersection([1, 2, 2, 3], [2, 3, 4]) // => [2, 3]
 */
export function intersection(a, b) {
  const other = new Set(b);
  return [...new Set(a)].filter((item) => other.has(item));
}

/**
 * Sort a copy of an array by a key, ascending or descending. Strings are
 * compared with `localeCompare`, so accents and case sort naturally.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => string | number} getKey
 * @param {'asc' | 'desc'} [order='asc']
 * @returns {T[]}
 * @example
 * sortBy([{ n: 'b' }, { n: 'a' }], (x) => x.n) // => [{ n: 'a' }, { n: 'b' }]
 * sortBy([3, 10, 2], (x) => x, 'desc') // => [10, 3, 2]
 */
export function sortBy(items, getKey, order = 'asc') {
  const dir = order === 'desc' ? -1 : 1;
  return [...items].sort((x, y) => {
    const a = getKey(x);
    const b = getKey(y);
    const result =
      typeof a === 'string' && typeof b === 'string'
        ? a.localeCompare(b)
        : a < b ? -1 : a > b ? 1 : 0;
    return result * dir;
  });
}

/**
 * Add up a number taken from each item, such as order totals.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => number} getValue
 * @returns {number}
 * @example
 * sumBy([{ qty: 2 }, { qty: 3 }], (x) => x.qty) // => 5
 */
export function sumBy(items, getValue) {
  return items.reduce((total, item) => total + getValue(item), 0);
}
