// Built from src/*.js by scripts/build.js. Run "npm run build" after editing a snippet.
window.SNIPPETS = {
 "count": 139,
 "categories": [
  {
   "id": "arrays",
   "title": "Arrays",
   "intro": "Chunk, dedupe, group, partition, sort and sum arrays without a utility library.",
   "count": 13
  },
  {
   "id": "objects",
   "title": "Objects",
   "intro": "Pick, omit, deep merge, compare and read or write nested paths safely.",
   "count": 10
  },
  {
   "id": "strings",
   "title": "Strings",
   "intro": "Case conversion, Unicode-safe slugs and truncation, word counts in any language, HTML escaping and masking.",
   "count": 14
  },
  {
   "id": "numbers",
   "title": "Numbers",
   "intro": "Rounding that behaves, lakh and crore formatting, compact numbers and locale-aware parsing.",
   "count": 10
  },
  {
   "id": "dates",
   "title": "Dates",
   "intro": "Add days and months, compare days, ISO weeks, ages and durations with the built-in Date.",
   "count": 11
  },
  {
   "id": "intl",
   "title": "Intl (PKR, Urdu, locales)",
   "intro": "Currency in PKR, Urdu dates and digits, relative time, lists, plurals and display names with the Intl APIs.",
   "count": 12
  },
  {
   "id": "dom",
   "title": "DOM",
   "intro": "Small helpers for selecting, creating, delegating events, forms, focus traps, RTL and downloads.",
   "count": 12
  },
  {
   "id": "async",
   "title": "Async",
   "intro": "Abortable sleep, timeouts, retries with backoff, concurrency limits, polling and promise helpers.",
   "count": 10
  },
  {
   "id": "fetch",
   "title": "Fetch and HTTP",
   "intro": "fetch with timeout and retry (Retry-After aware), JSON helpers with useful errors, pagination and a tiny API client.",
   "count": 7
  },
  {
   "id": "storage",
   "title": "Storage and cookies",
   "intro": "localStorage that never throws, values that expire, cleanup by prefix and safe cookies.",
   "count": 8
  },
  {
   "id": "url",
   "title": "URLs",
   "intro": "Query strings in and out, URL building, open redirect checks and WhatsApp click-to-chat links.",
   "count": 8
  },
  {
   "id": "clipboard",
   "title": "Clipboard",
   "intro": "Copy and read text, copy rich HTML, and wire up copy buttons with a fallback for older browsers.",
   "count": 4
  },
  {
   "id": "functions",
   "title": "Debounce, throttle and functions",
   "intro": "Debounce, throttle, once, memoize with a size limit, pipe, curry and frame-based throttling.",
   "count": 7
  },
  {
   "id": "validation",
   "title": "Validation",
   "intro": "Email, URL and password checks plus Pakistani CNIC, mobile, IBAN and postal code validation.",
   "count": 13
  }
 ],
 "snippets": [
  {
   "name": "chunk",
   "category": "arrays",
   "description": "Split an array into smaller arrays of a fixed size. The last chunk holds whatever is left over.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "size",
     "type": "number",
     "optional": false,
     "default": null,
     "description": "Items per chunk, a whole number of 1 or more."
    }
   ],
   "returns": "T[][]",
   "code": "function chunk(items, size) {\n  if (!Number.isInteger(size) || size < 1) {\n    throw new RangeError('size must be a whole number of 1 or more');\n  }\n  const out = [];\n  for (let i = 0; i < items.length; i += size) {\n    out.push(items.slice(i, i + size));\n  }\n  return out;\n}",
   "example": "chunk([1, 2, 3, 4, 5], 2) // => [[1, 2], [3, 4], [5]]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L1"
  },
  {
   "name": "unique",
   "category": "arrays",
   "description": "Remove duplicate values, keeping the first of each. Uses `Set`, so `NaN` is treated as equal to itself and objects are compared by reference.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "T[]",
   "code": "function unique(items) {\n  return [...new Set(items)];\n}",
   "example": "unique([3, 1, 3, 2, 1]) // => [3, 1, 2]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L22"
  },
  {
   "name": "uniqueBy",
   "category": "arrays",
   "description": "Remove duplicates by a key, such as an id or an email address. The first item with each key wins.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "getKey",
     "type": "(item: T) => unknown",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "T[]",
   "code": "function uniqueBy(items, getKey) {\n  const seen = new Set();\n  return items.filter((item) => {\n    const key = getKey(item);\n    if (seen.has(key)) return false;\n    seen.add(key);\n    return true;\n  });\n}",
   "example": "uniqueBy([{ id: 1, n: 'a' }, { id: 1, n: 'b' }, { id: 2, n: 'c' }], (x) => x.id)\n// => [{ id: 1, n: 'a' }, { id: 2, n: 'c' }]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L35"
  },
  {
   "name": "groupBy",
   "category": "arrays",
   "description": "Group items into an object of arrays by a key. Works like `Object.groupBy` but returns a plain object in every runtime.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "getKey",
     "type": "(item: T) => string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Record<string, T[]>",
   "code": "function groupBy(items, getKey) {\n  const groups = {};\n  for (const item of items) {\n    const key = getKey(item);\n    (groups[key] ??= []).push(item);\n  }\n  return groups;\n}",
   "example": "groupBy(['Lahore', 'Karachi', 'Larkana'], (c) => c[0])\n// => { L: ['Lahore', 'Larkana'], K: ['Karachi'] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L56"
  },
  {
   "name": "countBy",
   "category": "arrays",
   "description": "Count how many items fall under each key.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "getKey",
     "type": "(item: T) => string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Record<string, number>",
   "code": "function countBy(items, getKey) {\n  const counts = {};\n  for (const item of items) {\n    const key = getKey(item);\n    counts[key] = (counts[key] ?? 0) + 1;\n  }\n  return counts;\n}",
   "example": "countBy(['paid', 'cod', 'cod', 'paid', 'cod'], (s) => s) // => { paid: 2, cod: 3 }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L76"
  },
  {
   "name": "partition",
   "category": "arrays",
   "description": "Split an array in two: items that pass the test, and items that do not.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "test",
     "type": "(item: T) => boolean",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "[T[], T[]]",
   "code": "function partition(items, test) {\n  const pass = [];\n  const fail = [];\n  for (const item of items) (test(item) ? pass : fail).push(item);\n  return [pass, fail];\n}",
   "example": "partition([1, 2, 3, 4, 5], (n) => n % 2 === 0) // => [[2, 4], [1, 3, 5]]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L94"
  },
  {
   "name": "zip",
   "category": "arrays",
   "description": "Pair up items from several arrays by index. Stops at the shortest array.",
   "params": [
    {
     "name": "arrays",
     "type": "...unknown[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "unknown[][]",
   "code": "function zip(...arrays) {\n  const length = Math.min(...arrays.map((a) => a.length));\n  return Array.from({ length }, (_, i) => arrays.map((a) => a[i]));\n}",
   "example": "zip(['a', 'b', 'c'], [1, 2, 3]) // => [['a', 1], ['b', 2], ['c', 3]]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L110"
  },
  {
   "name": "range",
   "category": "arrays",
   "description": "Make an array of numbers from `start` up to, but not including, `end`.",
   "params": [
    {
     "name": "start",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "end",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "step",
     "type": "number",
     "optional": true,
     "default": "1",
     "description": "A positive or negative step, never 0."
    }
   ],
   "returns": "number[]",
   "code": "function range(start, end, step = 1) {\n  if (step === 0) throw new RangeError('step cannot be 0');\n  const length = Math.max(Math.ceil((end - start) / step), 0);\n  return Array.from({ length }, (_, i) => start + i * step);\n}",
   "example": "range(0, 5) // => [0, 1, 2, 3, 4]\nrange(10, 0, -5) // => [10, 5]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L122"
  },
  {
   "name": "shuffle",
   "category": "arrays",
   "description": "Shuffle a copy of an array with the Fisher-Yates algorithm. Pass your own random function to get repeatable results in tests.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "random",
     "type": "() => number",
     "optional": true,
     "default": "Math.random",
     "description": "Returns a number in [0, 1)."
    }
   ],
   "returns": "T[]",
   "code": "function shuffle(items, random = Math.random) {\n  const copy = [...items];\n  for (let i = copy.length - 1; i > 0; i--) {\n    const j = Math.floor(random() * (i + 1));\n    [copy[i], copy[j]] = [copy[j], copy[i]];\n  }\n  return copy;\n}",
   "example": "shuffle([1, 2, 3, 4]) // [3, 1, 4, 2] (random)",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L138"
  },
  {
   "name": "difference",
   "category": "arrays",
   "description": "Items that are in the first array but not in the second.",
   "params": [
    {
     "name": "a",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "b",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "T[]",
   "code": "function difference(a, b) {\n  const other = new Set(b);\n  return a.filter((item) => !other.has(item));\n}",
   "example": "difference([1, 2, 3, 4], [2, 4]) // => [1, 3]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L157"
  },
  {
   "name": "intersection",
   "category": "arrays",
   "description": "Items that are in both arrays, without duplicates.",
   "params": [
    {
     "name": "a",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "b",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "T[]",
   "code": "function intersection(a, b) {\n  const other = new Set(b);\n  return [...new Set(a)].filter((item) => other.has(item));\n}",
   "example": "intersection([1, 2, 2, 3], [2, 3, 4]) // => [2, 3]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L171"
  },
  {
   "name": "sortBy",
   "category": "arrays",
   "description": "Sort a copy of an array by a key, ascending or descending. Strings are compared with `localeCompare`, so accents and case sort naturally.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "getKey",
     "type": "(item: T) => string | number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "order",
     "type": "'asc' | 'desc'",
     "optional": true,
     "default": "'asc'",
     "description": ""
    }
   ],
   "returns": "T[]",
   "code": "function sortBy(items, getKey, order = 'asc') {\n  const dir = order === 'desc' ? -1 : 1;\n  return [...items].sort((x, y) => {\n    const a = getKey(x);\n    const b = getKey(y);\n    const result =\n      typeof a === 'string' && typeof b === 'string'\n        ? a.localeCompare(b)\n        : a < b ? -1 : a > b ? 1 : 0;\n    return result * dir;\n  });\n}",
   "example": "sortBy([{ n: 'b' }, { n: 'a' }], (x) => x.n) // => [{ n: 'a' }, { n: 'b' }]\nsortBy([3, 10, 2], (x) => x, 'desc') // => [10, 3, 2]",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L185"
  },
  {
   "name": "sumBy",
   "category": "arrays",
   "description": "Add up a number taken from each item, such as order totals.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "getValue",
     "type": "(item: T) => number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function sumBy(items, getValue) {\n  return items.reduce((total, item) => total + getValue(item), 0);\n}",
   "example": "sumBy([{ qty: 2 }, { qty: 3 }], (x) => x.qty) // => 5",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/arrays.js#L210"
  },
  {
   "name": "pick",
   "category": "objects",
   "description": "Make a new object with only the listed keys.",
   "params": [
    {
     "name": "obj",
     "type": "T",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "keys",
     "type": "K[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Pick<T, K>",
   "code": "function pick(obj, keys) {\n  const out = {};\n  for (const key of keys) {\n    if (Object.hasOwn(obj, key)) out[key] = obj[key];\n  }\n  return out;\n}",
   "example": "pick({ id: 1, name: 'Ali', password: 'x' }, ['id', 'name']) // => { id: 1, name: 'Ali' }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L1"
  },
  {
   "name": "omit",
   "category": "objects",
   "description": "Make a new object without the listed keys, for example to drop secrets before logging or sending data.",
   "params": [
    {
     "name": "obj",
     "type": "T",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "keys",
     "type": "K[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Omit<T, K>",
   "code": "function omit(obj, keys) {\n  const drop = new Set(keys);\n  return Object.fromEntries(Object.entries(obj).filter(([key]) => !drop.has(key)));\n}",
   "example": "omit({ id: 1, name: 'Ali', password: 'x' }, ['password']) // => { id: 1, name: 'Ali' }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L19"
  },
  {
   "name": "getPath",
   "category": "objects",
   "description": "Read a nested value with a dotted path such as `user.address.city` or `items.0.price`. Returns the fallback when any step is missing.",
   "params": [
    {
     "name": "obj",
     "type": "object",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "path",
     "type": "string | (string | number)[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "fallback",
     "type": "unknown",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "unknown",
   "code": "function getPath(obj, path, fallback = undefined) {\n  const parts = Array.isArray(path) ? path : String(path).split('.');\n  let current = obj;\n  for (const part of parts) {\n    if (current == null || !(part in Object(current))) return fallback;\n    current = current[part];\n  }\n  return current === undefined ? fallback : current;\n}",
   "example": "getPath({ user: { city: 'Karachi' } }, 'user.city') // => 'Karachi'\ngetPath({ items: [{ price: 450 }] }, 'items.0.price') // => 450\ngetPath({}, 'a.b', 'none') // => 'none'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L35"
  },
  {
   "name": "setPath",
   "category": "objects",
   "description": "Write a nested value with a dotted path, creating objects (or arrays for numeric steps) on the way. Changes and returns the same object. Refuses `__proto__`, `constructor` and `prototype` to block prototype pollution.",
   "params": [
    {
     "name": "obj",
     "type": "T",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "path",
     "type": "string | (string | number)[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "value",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "T",
   "code": "function setPath(obj, path, value) {\n  const parts = Array.isArray(path) ? path.map(String) : String(path).split('.');\n  if (parts.some((p) => p === '__proto__' || p === 'constructor' || p === 'prototype')) {\n    throw new Error('Unsafe path');\n  }\n  let current = obj;\n  parts.forEach((part, i) => {\n    if (i === parts.length - 1) {\n      current[part] = value;\n      return;\n    }\n    if (current[part] === null || typeof current[part] !== 'object') {\n      current[part] = /^\\d+$/.test(parts[i + 1]) ? [] : {};\n    }\n    current = current[part];\n  });\n  return obj;\n}",
   "example": "setPath({}, 'user.address.city', 'Lahore') // => { user: { address: { city: 'Lahore' } } }\nsetPath({}, 'tags.0', 'new') // => { tags: ['new'] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L57"
  },
  {
   "name": "deepMerge",
   "category": "objects",
   "description": "Deep merge plain objects into a new object. Later sources win; arrays and other values are replaced, not merged. Handy for default options.",
   "params": [
    {
     "name": "sources",
     "type": "...object",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "object",
   "code": "function deepMerge(...sources) {\n  const isPlain = (v) => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;\n  const result = {};\n  for (const source of sources) {\n    for (const [key, value] of Object.entries(source ?? {})) {\n      if (key === '__proto__') continue;\n      result[key] = isPlain(value) && isPlain(result[key]) ? deepMerge(result[key], value) : value;\n    }\n  }\n  return result;\n}",
   "example": "deepMerge({ a: { x: 1, y: 2 }, list: [1] }, { a: { y: 3 }, list: [2] })\n// => { a: { x: 1, y: 3 }, list: [2] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L89"
  },
  {
   "name": "deepEqual",
   "category": "objects",
   "description": "Compare two values deeply: primitives, arrays, plain objects, dates, maps and sets.",
   "params": [
    {
     "name": "a",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "b",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function deepEqual(a, b) {\n  if (Object.is(a, b)) return true;\n  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;\n  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;\n  if (a instanceof Date) return a.getTime() === b.getTime();\n  if (a instanceof Map || a instanceof Set) {\n    if (a.size !== b.size) return false;\n    if (a instanceof Set) return [...a].every((v) => b.has(v));\n    return [...a].every(([k, v]) => b.has(k) && deepEqual(v, b.get(k)));\n  }\n  const keysA = Object.keys(a);\n  const keysB = Object.keys(b);\n  if (keysA.length !== keysB.length) return false;\n  return keysA.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));\n}",
   "example": "deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }) // => true\ndeepEqual({ a: 1 }, { a: '1' }) // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L110"
  },
  {
   "name": "isEmpty",
   "category": "objects",
   "description": "Check whether a value is \"empty\": `null`, `undefined`, an empty string, array, map, set or object with no own keys.",
   "params": [
    {
     "name": "value",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isEmpty(value) {\n  if (value == null) return true;\n  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;\n  if (value instanceof Map || value instanceof Set) return value.size === 0;\n  if (typeof value === 'object') return Object.keys(value).length === 0;\n  return false;\n}",
   "example": "isEmpty({}) // => true\nisEmpty([0]) // => false\nisEmpty('  ') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L136"
  },
  {
   "name": "mapValues",
   "category": "objects",
   "description": "Change every value of an object with a function, keeping the keys.",
   "params": [
    {
     "name": "obj",
     "type": "Record<string, unknown>",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "fn",
     "type": "(value: unknown, key: string) => unknown",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Record<string, unknown>",
   "code": "function mapValues(obj, fn) {\n  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, fn(value, key)]));\n}",
   "example": "mapValues({ shirt: 1500, cap: 600 }, (p) => p * 2) // => { shirt: 3000, cap: 1200 }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L154"
  },
  {
   "name": "flattenObject",
   "category": "objects",
   "description": "Flatten a nested object into one level with dotted keys. Useful for CSV exports and form field names.",
   "params": [
    {
     "name": "obj",
     "type": "object",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "prefix",
     "type": "string",
     "optional": true,
     "default": "''",
     "description": ""
    }
   ],
   "returns": "Record<string, unknown>",
   "code": "function flattenObject(obj, prefix = '') {\n  const out = {};\n  for (const [key, value] of Object.entries(obj)) {\n    const path = prefix ? `${prefix}.${key}` : key;\n    if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {\n      Object.assign(out, flattenObject(value, path));\n    } else {\n      out[path] = value;\n    }\n  }\n  return out;\n}",
   "example": "flattenObject({ a: { b: 1, c: { d: 2 } }, e: [1, 2] })\n// => { 'a.b': 1, 'a.c.d': 2, e: [1, 2] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L166"
  },
  {
   "name": "compactObject",
   "category": "objects",
   "description": "Remove keys whose value is `null`, `undefined` or an empty string, for example before building a query string.",
   "params": [
    {
     "name": "obj",
     "type": "Record<string, unknown>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Record<string, unknown>",
   "code": "function compactObject(obj) {\n  return Object.fromEntries(\n    Object.entries(obj).filter(([, value]) => value !== null && value !== undefined && value !== ''),\n  );\n}",
   "example": "compactObject({ q: 'shoes', page: null, sort: '', size: 0 }) // => { q: 'shoes', size: 0 }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/objects.js#L189"
  },
  {
   "name": "capitalize",
   "category": "strings",
   "description": "Uppercase the first letter and leave the rest as it is.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function capitalize(text) {\n  return text.charAt(0).toUpperCase() + text.slice(1);\n}",
   "example": "capitalize('karachi') // => 'Karachi'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L1"
  },
  {
   "name": "titleCase",
   "category": "strings",
   "description": "Title Case every word, keeping short joining words (and, of, the...) in lowercase unless they come first.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function titleCase(text) {\n  const small = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to']);\n  return text\n    .toLowerCase()\n    .split(/(\\s+)/)\n    .map((word, i) => (i > 0 && small.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))\n    .join('');\n}",
   "example": "titleCase('the state bank of pakistan') // => 'The State Bank of Pakistan'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L12"
  },
  {
   "name": "slugify",
   "category": "strings",
   "description": "Turn any text into a URL slug: lowercase, accents removed, words joined with hyphens. Letters from other scripts (Urdu, Arabic, Chinese...) are kept, so Urdu titles still get readable slugs.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function slugify(text) {\n  return text\n    .normalize('NFKD')\n    .replace(/\\p{M}+/gu, (m, offset, s) => (/[a-z]/i.test(s[offset - 1] ?? '') ? '' : m))\n    .toLowerCase()\n    .replace(/[^\\p{L}\\p{N}\\p{M}]+/gu, '-')\n    .replace(/^-+|-+$/g, '')\n    .normalize('NFC');\n}",
   "example": "slugify('  Crème Brûlée & Chai, Lahore! ') // => 'creme-brulee-chai-lahore'\nslugify('پاکستان زندہ باد') // => 'پاکستان-زندہ-باد'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L29"
  },
  {
   "name": "words",
   "category": "strings",
   "description": "Split text into lowercase words, understanding camelCase, snake_case, kebab-case, acronyms and spaces. The case converters below use the same rules.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string[]",
   "code": "function words(text) {\n  return (\n    text\n      .replace(/([a-z\\d])([A-Z])/g, '$1 $2')\n      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')\n      .match(/[\\p{L}\\p{N}]+/gu) ?? []\n  ).map((w) => w.toLowerCase());\n}",
   "example": "words('parseHTTPResponse_fast-mode') // => ['parse', 'http', 'response', 'fast', 'mode']",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L49"
  },
  {
   "name": "camelCase",
   "category": "strings",
   "description": "Convert text to camelCase.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function camelCase(text) {\n  const parts = text\n    .replace(/([a-z\\d])([A-Z])/g, '$1 $2')\n    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')\n    .match(/[\\p{L}\\p{N}]+/gu) ?? [];\n  return parts\n    .map((w) => w.toLowerCase())\n    .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))\n    .join('');\n}",
   "example": "camelCase('order_total amount') // => 'orderTotalAmount'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L67"
  },
  {
   "name": "kebabCase",
   "category": "strings",
   "description": "Convert text to kebab-case.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function kebabCase(text) {\n  const parts = text\n    .replace(/([a-z\\d])([A-Z])/g, '$1 $2')\n    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')\n    .match(/[\\p{L}\\p{N}]+/gu) ?? [];\n  return parts.map((w) => w.toLowerCase()).join('-');\n}",
   "example": "kebabCase('orderTotal Amount') // => 'order-total-amount'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L85"
  },
  {
   "name": "snakeCase",
   "category": "strings",
   "description": "Convert text to snake_case.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function snakeCase(text) {\n  const parts = text\n    .replace(/([a-z\\d])([A-Z])/g, '$1 $2')\n    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')\n    .match(/[\\p{L}\\p{N}]+/gu) ?? [];\n  return parts.map((w) => w.toLowerCase()).join('_');\n}",
   "example": "snakeCase('orderTotal-Amount') // => 'order_total_amount'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L100"
  },
  {
   "name": "truncate",
   "category": "strings",
   "description": "Shorten text to a maximum number of characters and add an ellipsis. It counts graphemes with `Intl.Segmenter`, so emoji and accented letters are never cut in half.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "max",
     "type": "number",
     "optional": false,
     "default": null,
     "description": "Maximum length, ellipsis included."
    },
    {
     "name": "ellipsis",
     "type": "string",
     "optional": true,
     "default": "'…'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function truncate(text, max, ellipsis = '…') {\n  const graphemes = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);\n  if (graphemes.length <= max) return text;\n  const room = Math.max(max - [...ellipsis].length, 0);\n  return graphemes.slice(0, room).join('').trimEnd() + ellipsis;\n}",
   "example": "truncate('Free delivery across Pakistan', 13) // => 'Free deliver…'\ntruncate('Hi 👋🏽 there', 5) // => 'Hi 👋🏽…'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L115"
  },
  {
   "name": "countWords",
   "category": "strings",
   "description": "Count words in any language with `Intl.Segmenter`. Works for Urdu and other scripts where a simple split on spaces is not enough.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function countWords(text, locale = 'en') {\n  let count = 0;\n  for (const part of new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)) {\n    if (part.isWordLike) count++;\n  }\n  return count;\n}",
   "example": "countWords(\"It's a COD order, isn't it?\") // => 6\ncountWords('میرا نام علی ہے', 'ur') // => 4",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L134"
  },
  {
   "name": "escapeHtml",
   "category": "strings",
   "description": "Escape the five HTML special characters so user text is safe to put inside HTML or an attribute.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function escapeHtml(text) {\n  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' };\n  return String(text).replace(/[&<>\"']/g, (ch) => map[ch]);\n}",
   "example": "escapeHtml('<b title=\"x\">Tom & Jerry\\'s</b>')\n// => '&lt;b title=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/b&gt;'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L152"
  },
  {
   "name": "interpolate",
   "category": "strings",
   "description": "Fill `{placeholders}` in a template from an object. Unknown names are left untouched so mistakes are easy to see.",
   "params": [
    {
     "name": "template",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "values",
     "type": "Record<string, unknown>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function interpolate(template, values) {\n  return template.replace(/\\{(\\w+)\\}/g, (match, key) => (Object.hasOwn(values, key) ? String(values[key]) : match));\n}",
   "example": "interpolate('Hi {name}, your order #{id} is on its way', { name: 'Sara', id: 42 })\n// => 'Hi Sara, your order #42 is on its way'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L166"
  },
  {
   "name": "maskString",
   "category": "strings",
   "description": "Hide all but the last few characters, for card numbers, phone numbers or CNICs on receipts. Separators such as spaces and dashes are kept.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "visible",
     "type": "number",
     "optional": true,
     "default": "4",
     "description": ""
    },
    {
     "name": "maskChar",
     "type": "string",
     "optional": true,
     "default": "'•'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function maskString(text, visible = 4, maskChar = '•') {\n  let remaining = text.replace(/[^\\p{L}\\p{N}]/gu, '').length - visible;\n  return text.replace(/[\\p{L}\\p{N}]/gu, (ch) => (remaining-- > 0 ? maskChar : ch));\n}",
   "example": "maskString('0300-1234567', 3) // => '••••-••••567'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L180"
  },
  {
   "name": "isRtl",
   "category": "strings",
   "description": "Check whether text is mostly right-to-left (Urdu, Arabic, Persian, Hebrew, Sindhi, Pashto), so you can set `dir=\"rtl\"` on user content.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isRtl(text) {\n  const rtl = (text.match(/[֐-ࣿיִ-﷿ﹰ-﻿]/g) ?? []).length;\n  const ltr = (text.match(/[A-Za-zÀ-ɏЀ-ӿ]/g) ?? []).length;\n  return rtl > ltr;\n}",
   "example": "isRtl('آپ کا آرڈر') // => true\nisRtl('Order 42 آرڈر') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L195"
  },
  {
   "name": "initials",
   "category": "strings",
   "description": "Get initials from a name for avatars.",
   "params": [
    {
     "name": "name",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "max",
     "type": "number",
     "optional": true,
     "default": "2",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function initials(name, max = 2) {\n  return name\n    .trim()\n    .split(/\\s+/)\n    .filter(Boolean)\n    .slice(0, max)\n    .map((part) => [...part][0].toUpperCase())\n    .join('');\n}",
   "example": "initials('Muhammad Asim Saleem') // => 'MA'\ninitials('ayesha') // => 'A'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/strings.js#L210"
  },
  {
   "name": "clamp",
   "category": "numbers",
   "description": "Keep a number between a minimum and a maximum.",
   "params": [
    {
     "name": "value",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "min",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "max",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function clamp(value, min, max) {\n  return Math.min(Math.max(value, min), max);\n}",
   "example": "clamp(15, 0, 10) // => 10\nclamp(-3, 0, 10) // => 0",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L1"
  },
  {
   "name": "roundTo",
   "category": "numbers",
   "description": "Round to a number of decimal places without the usual floating point surprises (`1.005` rounds to `1.01`, not `1`). Works for very small and very large numbers too, which JavaScript writes as `1e-7` or `1e+21`.",
   "params": [
    {
     "name": "value",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "decimals",
     "type": "number",
     "optional": true,
     "default": "0",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function roundTo(value, decimals = 0) {\n  const sign = Math.sign(value) || 1;\n  // Move the decimal point by editing the exponent, so no multiplication\n  // error creeps in. String(n) may already use exponent notation.\n  const shift = (n, places) => {\n    const [mantissa, exponent = '0'] = String(n).split('e');\n    return Number(`${mantissa}e${Number(exponent) + places}`);\n  };\n  return sign * shift(Math.round(shift(Math.abs(value), decimals)), -decimals);\n}",
   "example": "roundTo(1.005, 2) // => 1.01\nroundTo(1234.5678, -2) // => 1200\nroundTo(0.000000123, 8) // => 0.00000012",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L15"
  },
  {
   "name": "randomInt",
   "category": "numbers",
   "description": "A random whole number between `min` and `max`, both included.",
   "params": [
    {
     "name": "min",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "max",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "random",
     "type": "() => number",
     "optional": true,
     "default": "Math.random",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function randomInt(min, max, random = Math.random) {\n  const lo = Math.ceil(min);\n  const hi = Math.floor(max);\n  return Math.floor(random() * (hi - lo + 1)) + lo;\n}",
   "example": "randomInt(1, 6) // 4 (random dice roll)",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L38"
  },
  {
   "name": "average",
   "category": "numbers",
   "description": "Average of a list of numbers. Returns `NaN` for an empty list.",
   "params": [
    {
     "name": "values",
     "type": "number[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function average(values) {\n  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN;\n}",
   "example": "average([4, 8, 6]) // => 6",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L53"
  },
  {
   "name": "median",
   "category": "numbers",
   "description": "Median (middle value) of a list of numbers. The input is not changed.",
   "params": [
    {
     "name": "values",
     "type": "number[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function median(values) {\n  if (!values.length) return NaN;\n  const sorted = values.toSorted((a, b) => a - b);\n  const mid = Math.floor(sorted.length / 2);\n  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;\n}",
   "example": "median([7, 1, 3]) // => 3\nmedian([1, 2, 3, 10]) // => 2.5",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L64"
  },
  {
   "name": "formatLakh",
   "category": "numbers",
   "description": "Format a number in lakh and crore grouping (12,34,56,789), the way prices and salaries are written in Pakistan and India.",
   "params": [
    {
     "name": "value",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "decimals",
     "type": "number",
     "optional": true,
     "default": "0",
     "description": "Maximum decimal places."
    }
   ],
   "returns": "string",
   "code": "function formatLakh(value, decimals = 0) {\n  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: decimals }).format(value);\n}",
   "example": "formatLakh(12345678) // => '1,23,45,678'\nformatLakh(1500.756, 2) // => '1,500.76'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L79"
  },
  {
   "name": "toLakhCrore",
   "category": "numbers",
   "description": "Say a large amount in words with lakh and crore, as used in Pakistani property, car and salary listings.",
   "params": [
    {
     "name": "value",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "decimals",
     "type": "number",
     "optional": true,
     "default": "2",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function toLakhCrore(value, decimals = 2) {\n  const fmt = (n) => new Intl.NumberFormat('en', { maximumFractionDigits: decimals }).format(n);\n  const abs = Math.abs(value);\n  if (abs >= 1e7) return `${fmt(value / 1e7)} crore`;\n  if (abs >= 1e5) return `${fmt(value / 1e5)} lakh`;\n  return fmt(value);\n}",
   "example": "toLakhCrore(4500000) // => '45 lakh'\ntoLakhCrore(12500000) // => '1.25 crore'\ntoLakhCrore(95000) // => '95,000'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L93"
  },
  {
   "name": "formatCompact",
   "category": "numbers",
   "description": "Short, human friendly numbers like 1.2K, 3.4M, using the browser's locale rules. Try `'ur'` for lakh and crore in Urdu.",
   "params": [
    {
     "name": "value",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatCompact(value, locale = 'en') {\n  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);\n}",
   "example": "formatCompact(1250) // => '1.3K'\nformatCompact(2500000) // => '2.5M'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L112"
  },
  {
   "name": "parseLocaleNumber",
   "category": "numbers",
   "description": "Turn a number written for a locale back into a JavaScript number. It reads the group and decimal separators from `Intl`, so `1.234,5` works for German and `1,23,456.5` for Pakistan.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function parseLocaleNumber(text, locale = 'en') {\n  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);\n  const group = parts.find((p) => p.type === 'group')?.value ?? ',';\n  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';\n  const cleaned = text\n    .replaceAll(group, '')\n    .replace(/[\\s  ]/g, '')\n    .replace(decimal, '.')\n    .replace(/[^\\d.-]/g, '');\n  return cleaned ? Number(cleaned) : NaN;\n}",
   "example": "parseLocaleNumber('1,23,456.50') // => 123456.5\nparseLocaleNumber('1.234,5', 'de-DE') // => 1234.5",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L126"
  },
  {
   "name": "percentOf",
   "category": "numbers",
   "description": "Percentage of a part out of a total, rounded. Returns 0 when the total is 0.",
   "params": [
    {
     "name": "part",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "total",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "decimals",
     "type": "number",
     "optional": true,
     "default": "0",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function percentOf(part, total, decimals = 0) {\n  if (!total) return 0;\n  const factor = 10 ** decimals;\n  return Math.round((part / total) * 100 * factor) / factor;\n}",
   "example": "percentOf(37, 120) // => 31\npercentOf(1, 3, 1) // => 33.3",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/numbers.js#L149"
  },
  {
   "name": "addDays",
   "category": "dates",
   "description": "Add (or subtract) days to a date and return a new `Date`. Uses calendar days, so it stays correct across daylight saving changes.",
   "params": [
    {
     "name": "date",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "days",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Date",
   "code": "function addDays(date, days) {\n  const copy = new Date(date);\n  copy.setDate(copy.getDate() + days);\n  return copy;\n}",
   "example": "toISODate(addDays(new Date(2026, 11, 30), 3)) // => '2027-01-02'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L1"
  },
  {
   "name": "addMonths",
   "category": "dates",
   "description": "Add months and clamp to the last day when the target month is shorter, so 31 January plus one month is 28 (or 29) February, not 3 March.",
   "params": [
    {
     "name": "date",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "months",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Date",
   "code": "function addMonths(date, months) {\n  const copy = new Date(date);\n  const day = copy.getDate();\n  copy.setDate(1);\n  copy.setMonth(copy.getMonth() + months);\n  const lastDay = new Date(copy.getFullYear(), copy.getMonth() + 1, 0).getDate();\n  copy.setDate(Math.min(day, lastDay));\n  return copy;\n}",
   "example": "toISODate(addMonths(new Date(2026, 0, 31), 1)) // => '2026-02-28'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L16"
  },
  {
   "name": "diffInDays",
   "category": "dates",
   "description": "Whole calendar days from `a` to `b` (negative when `b` is earlier). Times of day are ignored.",
   "params": [
    {
     "name": "a",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "b",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function diffInDays(a, b) {\n  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());\n  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());\n  return Math.round((utcB - utcA) / 86400000);\n}",
   "example": "diffInDays(new Date(2026, 11, 16, 23), new Date(2026, 11, 25, 1)) // => 9",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L35"
  },
  {
   "name": "startOfDay",
   "category": "dates",
   "description": "A new date set to midnight (local time) of the same day.",
   "params": [
    {
     "name": "date",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Date",
   "code": "function startOfDay(date) {\n  const copy = new Date(date);\n  copy.setHours(0, 0, 0, 0);\n  return copy;\n}",
   "example": "startOfDay(new Date(2026, 11, 16, 15, 30)).getHours() // => 0",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L50"
  },
  {
   "name": "isSameDay",
   "category": "dates",
   "description": "Check whether two dates fall on the same calendar day.",
   "params": [
    {
     "name": "a",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "b",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isSameDay(a, b) {\n  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();\n}",
   "example": "isSameDay(new Date(2026, 11, 16, 1), new Date(2026, 11, 16, 23)) // => true",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L63"
  },
  {
   "name": "daysInMonth",
   "category": "dates",
   "description": "Number of days in a month. `month` is 1 to 12 here, as people write it.",
   "params": [
    {
     "name": "year",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "month",
     "type": "number",
     "optional": false,
     "default": null,
     "description": "1 = January, 12 = December."
    }
   ],
   "returns": "number",
   "code": "function daysInMonth(year, month) {\n  return new Date(year, month, 0).getDate();\n}",
   "example": "daysInMonth(2028, 2) // => 29\ndaysInMonth(2026, 4) // => 30",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L75"
  },
  {
   "name": "toISODate",
   "category": "dates",
   "description": "Format a date as `YYYY-MM-DD` in local time. Unlike `toISOString().slice(0, 10)` it never shifts the day for users east or west of UTC (Pakistan is UTC+5).",
   "params": [
    {
     "name": "date",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function toISODate(date) {\n  const pad = (n) => String(n).padStart(2, '0');\n  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;\n}",
   "example": "toISODate(new Date(2026, 11, 16, 2, 0)) // => '2026-12-16'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L88"
  },
  {
   "name": "isoWeek",
   "category": "dates",
   "description": "ISO 8601 week number (weeks start on Monday, week 1 holds the first Thursday of the year).",
   "params": [
    {
     "name": "date",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function isoWeek(date) {\n  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));\n  const day = d.getUTCDay() || 7;\n  d.setUTCDate(d.getUTCDate() + 4 - day);\n  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));\n  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);\n}",
   "example": "isoWeek(new Date(2026, 11, 16)) // => 51\nisoWeek(new Date(2027, 0, 1)) // => 53",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L102"
  },
  {
   "name": "ageOn",
   "category": "dates",
   "description": "Age in full years on a given day (today by default).",
   "params": [
    {
     "name": "birthDate",
     "type": "Date",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "on",
     "type": "Date",
     "optional": true,
     "default": "new Date()",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function ageOn(birthDate, on = new Date()) {\n  let age = on.getFullYear() - birthDate.getFullYear();\n  const beforeBirthday =\n    on.getMonth() < birthDate.getMonth() ||\n    (on.getMonth() === birthDate.getMonth() && on.getDate() < birthDate.getDate());\n  if (beforeBirthday) age--;\n  return age;\n}",
   "example": "ageOn(new Date(2000, 11, 17), new Date(2026, 11, 16)) // => 25",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L119"
  },
  {
   "name": "formatDuration",
   "category": "dates",
   "description": "Turn milliseconds into a short duration like `1h 5m 3s`.",
   "params": [
    {
     "name": "ms",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatDuration(ms) {\n  const units = [['d', 86400000], ['h', 3600000], ['m', 60000], ['s', 1000]];\n  let rest = Math.abs(ms);\n  const parts = [];\n  for (const [label, size] of units) {\n    const amount = Math.floor(rest / size);\n    rest -= amount * size;\n    if (amount) parts.push(`${amount}${label}`);\n  }\n  return (ms < 0 ? '-' : '') + (parts.join(' ') || '0s');\n}",
   "example": "formatDuration(3903000) // => '1h 5m 3s'\nformatDuration(90061000) // => '1d 1h 1m 1s'\nformatDuration(450) // => '0s'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L136"
  },
  {
   "name": "isValidDate",
   "category": "dates",
   "description": "Check for a real date, rejecting `Invalid Date` and impossible strings such as `2026-02-30`.",
   "params": [
    {
     "name": "value",
     "type": "Date | string",
     "optional": false,
     "default": null,
     "description": "A `Date` or a `YYYY-MM-DD` string."
    }
   ],
   "returns": "boolean",
   "code": "function isValidDate(value) {\n  if (value instanceof Date) return !Number.isNaN(value.getTime());\n  const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(value));\n  if (!match) return false;\n  const [, y, m, d] = match.map(Number);\n  const date = new Date(Date.UTC(y, m - 1, d));\n  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;\n}",
   "example": "isValidDate('2026-02-28') // => true\nisValidDate('2026-02-30') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dates.js#L157"
  },
  {
   "name": "formatPKR",
   "category": "intl",
   "description": "Format an amount in Pakistani rupees. Shows paisa only when there are any. Pass `'ur-PK'` for Urdu text around the amount.",
   "params": [
    {
     "name": "amount",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en-PK'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatPKR(amount, locale = 'en-PK') {\n  const hasPaisa = !Number.isInteger(Math.round(amount * 100) / 100);\n  return new Intl.NumberFormat(locale, {\n    style: 'currency',\n    currency: 'PKR',\n    minimumFractionDigits: hasPaisa ? 2 : 0,\n    maximumFractionDigits: 2,\n  }).format(amount);\n}",
   "example": "formatPKR(1500) // => 'Rs 1,500'\nformatPKR(1500.5) // => 'Rs 1,500.50'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L1"
  },
  {
   "name": "formatCurrency",
   "category": "intl",
   "description": "Format money in any currency and locale with `Intl.NumberFormat`.",
   "params": [
    {
     "name": "amount",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "currency",
     "type": "string",
     "optional": false,
     "default": null,
     "description": "ISO 4217 code such as `USD`, `AED`, `SAR`, `GBP`."
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatCurrency(amount, currency, locale = 'en') {\n  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);\n}",
   "example": "formatCurrency(49.99, 'USD') // => '$49.99'\nformatCurrency(250, 'AED', 'en-AE') // => 'AED 250.00'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L21"
  },
  {
   "name": "formatDateTime",
   "category": "intl",
   "description": "Format a date and time for Pakistan by default (`Asia/Karachi`, UTC+5), whatever time zone the visitor's device is in.",
   "params": [
    {
     "name": "date",
     "type": "Date | number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "Intl.DateTimeFormatOptions",
     "optional": true,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en-PK'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatDateTime(date, options = {}, locale = 'en-PK') {\n  return new Intl.DateTimeFormat(locale, {\n    day: 'numeric',\n    month: 'short',\n    year: 'numeric',\n    hour: 'numeric',\n    minute: '2-digit',\n    timeZone: 'Asia/Karachi',\n    ...options,\n  }).format(date);\n}",
   "example": "formatDateTime(new Date('2026-12-16T10:30:00Z')) // => '16 Dec 2026, 3:30 pm'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L35"
  },
  {
   "name": "formatUrduDate",
   "category": "intl",
   "description": "Format a date in Urdu, for example on invoices or SMS receipts.",
   "params": [
    {
     "name": "date",
     "type": "Date | number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "style",
     "type": "'full' | 'long' | 'medium' | 'short'",
     "optional": true,
     "default": "'long'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatUrduDate(date, style = 'long') {\n  return new Intl.DateTimeFormat('ur-PK', { dateStyle: style, timeZone: 'Asia/Karachi' }).format(date);\n}",
   "example": "formatUrduDate(new Date('2026-12-16T10:30:00Z')) // => '16 دسمبر، 2026'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L57"
  },
  {
   "name": "timeAgo",
   "category": "intl",
   "description": "\"3 minutes ago\", \"in 2 days\", \"yesterday\": relative time in any language with `Intl.RelativeTimeFormat`, picking the best unit for you.",
   "params": [
    {
     "name": "date",
     "type": "Date | number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    },
    {
     "name": "now",
     "type": "Date | number",
     "optional": true,
     "default": "Date.now()",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function timeAgo(date, locale = 'en', now = Date.now()) {\n  const seconds = Math.round((Number(date) - Number(now)) / 1000);\n  const units = [\n    ['year', 31536000], ['month', 2592000], ['week', 604800],\n    ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1],\n  ];\n  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });\n  for (const [unit, size] of units) {\n    if (Math.abs(seconds) >= size || unit === 'second') {\n      return rtf.format(Math.round(seconds / size), unit);\n    }\n  }\n}",
   "example": "timeAgo(Date.now() - 3 * 60000) // '3 minutes ago'\ntimeAgo(new Date(2026, 0, 1), 'en', new Date(2026, 0, 2)) // => 'yesterday'\ntimeAgo(0, 'ur', 2 * 3600000) // => '2 گھنٹے پہلے'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L69"
  },
  {
   "name": "formatList",
   "category": "intl",
   "description": "Join a list the way people write it: \"a, b and c\" or \"a, b, or c\", in any language.",
   "params": [
    {
     "name": "items",
     "type": "string[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "type",
     "type": "'conjunction' | 'disjunction'",
     "optional": true,
     "default": "'conjunction'",
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatList(items, type = 'conjunction', locale = 'en') {\n  return new Intl.ListFormat(locale, { style: 'long', type }).format(items);\n}",
   "example": "formatList(['Karachi', 'Lahore', 'Quetta']) // => 'Karachi, Lahore, and Quetta'\nformatList(['card', 'COD'], 'disjunction') // => 'card or COD'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L95"
  },
  {
   "name": "pluralize",
   "category": "intl",
   "description": "Pick the right word for a count with `Intl.PluralRules`, then build \"1 item\" / \"3 items\".",
   "params": [
    {
     "name": "count",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "forms",
     "type": "{ one: string, other: string, [rule: string]: string }",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function pluralize(count, forms, locale = 'en') {\n  const rule = new Intl.PluralRules(locale).select(count);\n  return `${count} ${forms[rule] ?? forms.other}`;\n}",
   "example": "pluralize(1, { one: 'item', other: 'items' }) // => '1 item'\npluralize(5, { one: 'item', other: 'items' }) // => '5 items'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L110"
  },
  {
   "name": "ordinal",
   "category": "intl",
   "description": "English ordinal numbers: 1st, 2nd, 3rd, 11th, 22nd.",
   "params": [
    {
     "name": "n",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function ordinal(n) {\n  const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th' };\n  return `${n}${suffix[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]}`;\n}",
   "example": "ordinal(1) // => '1st'\nordinal(12) // => '12th'\nordinal(23) // => '23rd'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L126"
  },
  {
   "name": "displayName",
   "category": "intl",
   "description": "Country, language or currency names in any language with `Intl.DisplayNames`, for dropdowns without a big data file.",
   "params": [
    {
     "name": "code",
     "type": "string",
     "optional": false,
     "default": null,
     "description": "Region (`PK`), language (`ur`) or currency (`PKR`) code."
    },
    {
     "name": "type",
     "type": "'region' | 'language' | 'currency'",
     "optional": true,
     "default": "'region'",
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function displayName(code, type = 'region', locale = 'en') {\n  return new Intl.DisplayNames([locale], { type }).of(code);\n}",
   "example": "displayName('PK') // => 'Pakistan'\ndisplayName('PK', 'region', 'ur') // => 'پاکستان'\ndisplayName('PKR', 'currency') // => 'Pakistani Rupee'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L140"
  },
  {
   "name": "naturalSort",
   "category": "intl",
   "description": "Sort strings for humans: locale aware, case insensitive, and with numbers in natural order (file2 before file10).",
   "params": [
    {
     "name": "items",
     "type": "string[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "locale",
     "type": "string",
     "optional": true,
     "default": "'en'",
     "description": ""
    }
   ],
   "returns": "string[]",
   "code": "function naturalSort(items, locale = 'en') {\n  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });\n  return items.toSorted(collator.compare);\n}",
   "example": "naturalSort(['file10', 'File2', 'file1']) // => ['file1', 'File2', 'file10']",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L156"
  },
  {
   "name": "toUrduDigits",
   "category": "intl",
   "description": "Write Western digits as Urdu (Eastern Arabic-Indic) digits: ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹.",
   "params": [
    {
     "name": "value",
     "type": "string | number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function toUrduDigits(value) {\n  return String(value).replace(/\\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);\n}",
   "example": "toUrduDigits('0300-1234567') // => '۰۳۰۰-۱۲۳۴۵۶۷'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L170"
  },
  {
   "name": "toLatinDigits",
   "category": "intl",
   "description": "Turn Urdu, Persian or Arabic digits back into 0-9, for example before validating a phone number typed on an Urdu keyboard.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function toLatinDigits(text) {\n  return text\n    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))\n    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));\n}",
   "example": "toLatinDigits('۰۳۰۰-۱۲۳۴۵۶۷') // => '0300-1234567'\ntoLatinDigits('٤٥٦') // => '456'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/intl.js#L181"
  },
  {
   "name": "qs",
   "category": "dom",
   "description": "Short `querySelector` that throws a clear error when nothing matches, so typos in selectors fail loudly instead of with \"cannot read properties of null\".",
   "params": [
    {
     "name": "selector",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "root",
     "type": "ParentNode",
     "optional": true,
     "default": "document",
     "description": ""
    }
   ],
   "returns": "Element",
   "code": "function qs(selector, root = document) {\n  const el = root.querySelector(selector);\n  if (!el) throw new Error(`No element matches \"${selector}\"`);\n  return el;\n}",
   "example": "const form = qs('#checkout-form');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L1"
  },
  {
   "name": "qsa",
   "category": "dom",
   "description": "`querySelectorAll` that returns a real array, so `map`, `filter` and friends work directly.",
   "params": [
    {
     "name": "selector",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "root",
     "type": "ParentNode",
     "optional": true,
     "default": "document",
     "description": ""
    }
   ],
   "returns": "Element[]",
   "code": "function qsa(selector, root = document) {\n  return [...root.querySelectorAll(selector)];\n}",
   "example": "qsa('.product-card').filter((card) => card.dataset.stock === '0');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L17"
  },
  {
   "name": "h",
   "category": "dom",
   "description": "Create an element with attributes, properties, event listeners and children in one call. Text children are added as text nodes, so they are never parsed as HTML.",
   "params": [
    {
     "name": "tag",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "props",
     "type": "Record<string, any>",
     "optional": true,
     "default": null,
     "description": "`class`, `style` (object), `dataset` (object), `on<Event>` handlers, other attributes."
    },
    {
     "name": "children",
     "type": "...(Node | string | number | null | false)",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "HTMLElement",
   "code": "function h(tag, props = {}, ...children) {\n  const el = document.createElement(tag);\n  for (const [key, value] of Object.entries(props ?? {})) {\n    if (value == null || value === false) continue;\n    if (key === 'class' || key === 'className') el.className = Array.isArray(value) ? value.filter(Boolean).join(' ') : value;\n    else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);\n    else if (key === 'dataset') Object.assign(el.dataset, value);\n    else if (/^on[A-Z]/.test(key)) el.addEventListener(key.slice(2).toLowerCase(), value);\n    else if (value === true) el.setAttribute(key, '');\n    else el.setAttribute(key, String(value));\n  }\n  for (const child of children.flat()) {\n    if (child == null || child === false) continue;\n    el.append(child instanceof Node ? child : document.createTextNode(String(child)));\n  }\n  return el;\n}",
   "example": "const btn = h('button', { class: 'btn', type: 'button', onClick: addToCart }, 'Add to cart');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L30"
  },
  {
   "name": "delegate",
   "category": "dom",
   "description": "Event delegation: one listener on a parent handles events from matching children, including ones added later. Returns a function that removes it.",
   "params": [
    {
     "name": "parent",
     "type": "Element | Document",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "type",
     "type": "string",
     "optional": false,
     "default": null,
     "description": "Event type, such as `click`."
    },
    {
     "name": "selector",
     "type": "string",
     "optional": false,
     "default": null,
     "description": "Children to react to."
    },
    {
     "name": "handler",
     "type": "(event: Event, target: Element) => void",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "() => void",
   "code": "function delegate(parent, type, selector, handler) {\n  const listener = (event) => {\n    const target = event.target.closest?.(selector);\n    if (target && parent.contains(target)) handler(event, target);\n  };\n  parent.addEventListener(type, listener);\n  return () => parent.removeEventListener(type, listener);\n}",
   "example": "delegate(cartList, 'click', '.remove-item', (event, button) => removeItem(button.dataset.sku));",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L59"
  },
  {
   "name": "serializeForm",
   "category": "dom",
   "description": "Read a form into a plain object. Fields with the same name (checkboxes, multi-selects) become arrays. File inputs are skipped.",
   "params": [
    {
     "name": "form",
     "type": "HTMLFormElement",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Record<string, string | string[]>",
   "code": "function serializeForm(form) {\n  const out = {};\n  for (const [key, value] of new FormData(form)) {\n    if (typeof value !== 'string') continue;\n    const field = form.elements.namedItem(key);\n    const isList = field instanceof RadioNodeList ? field[0]?.type === 'checkbox' : field?.multiple === true;\n    if (key in out) out[key] = [].concat(out[key], value);\n    else out[key] = isList ? [value] : value;\n  }\n  return out;\n}",
   "example": "const data = serializeForm(qs('#checkout-form'));\n// { name: 'Ayesha', city: 'Lahore', payment: 'cod', extras: ['gift-wrap', 'sms'] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L79"
  },
  {
   "name": "fillForm",
   "category": "dom",
   "description": "Fill a form from an object, for \"edit address\" screens or restoring a draft. Handles text inputs, selects, multi-selects, radios and checkboxes.",
   "params": [
    {
     "name": "form",
     "type": "HTMLFormElement",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "values",
     "type": "Record<string, unknown>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "void",
   "code": "function fillForm(form, values) {\n  for (const [name, value] of Object.entries(values)) {\n    const list = [].concat(value ?? '').map(String);\n    for (const field of [...form.elements].filter((el) => el.name === name)) {\n      if (field.type === 'checkbox' || field.type === 'radio') field.checked = list.includes(field.value);\n      else if (field.multiple) [...field.options].forEach((o) => { o.selected = list.includes(o.value); });\n      else if (field.type !== 'file') field.value = list[0] ?? '';\n    }\n  }\n}",
   "example": "fillForm(qs('#address-form'), { city: 'Karachi', payment: 'cod', extras: ['sms'] });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L100"
  },
  {
   "name": "siblings",
   "category": "dom",
   "description": "All siblings of an element, not including the element itself.",
   "params": [
    {
     "name": "el",
     "type": "Element",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Element[]",
   "code": "function siblings(el) {\n  return el.parentElement ? [...el.parentElement.children].filter((child) => child !== el) : [];\n}",
   "example": "siblings(activeTab).forEach((tab) => tab.setAttribute('aria-selected', 'false'));",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L120"
  },
  {
   "name": "onReady",
   "category": "dom",
   "description": "Run code once the DOM is ready. Runs right away if it already is, so it is safe to call from scripts loaded late or with `defer`.",
   "params": [
    {
     "name": "fn",
     "type": "() => void",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "void",
   "code": "function onReady(fn) {\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });\n  else fn();\n}",
   "example": "onReady(() => initGallery());",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L131"
  },
  {
   "name": "setLanguage",
   "category": "dom",
   "description": "Set the page language and text direction together. Urdu, Arabic, Persian, Sindhi, Pashto and Hebrew switch the page to right-to-left.",
   "params": [
    {
     "name": "lang",
     "type": "string",
     "optional": false,
     "default": null,
     "description": "A BCP 47 tag such as `ur`, `ur-PK` or `en`."
    },
    {
     "name": "root",
     "type": "HTMLElement",
     "optional": true,
     "default": "document.documentElement",
     "description": ""
    }
   ],
   "returns": "'rtl' | 'ltr'",
   "code": "function setLanguage(lang, root = document.documentElement) {\n  const rtl = ['ar', 'fa', 'he', 'ps', 'sd', 'ur', 'ug', 'yi', 'ckb', 'dv'];\n  const dir = rtl.includes(lang.toLowerCase().split(/[-_]/)[0]) ? 'rtl' : 'ltr';\n  root.lang = lang;\n  root.dir = dir;\n  return dir;\n}",
   "example": "setLanguage('ur'); // <html lang=\"ur\" dir=\"rtl\">",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L144"
  },
  {
   "name": "trapFocus",
   "category": "dom",
   "description": "Keep keyboard focus inside a dialog or menu: Tab and Shift+Tab wrap around. Returns a function that releases the trap.",
   "params": [
    {
     "name": "container",
     "type": "HTMLElement",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "() => void",
   "code": "function trapFocus(container) {\n  const selector = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"]), [contenteditable=\"true\"]';\n  const onKeydown = (event) => {\n    if (event.key !== 'Tab') return;\n    const items = [...container.querySelectorAll(selector)].filter((el) => !el.closest('[hidden], [inert]'));\n    if (!items.length) {\n      event.preventDefault();\n      return;\n    }\n    const first = items[0];\n    const last = items[items.length - 1];\n    const active = document.activeElement;\n    if (event.shiftKey && (active === first || !container.contains(active))) {\n      event.preventDefault();\n      last.focus();\n    } else if (!event.shiftKey && (active === last || !container.contains(active))) {\n      event.preventDefault();\n      first.focus();\n    }\n  };\n  container.addEventListener('keydown', onKeydown);\n  return () => container.removeEventListener('keydown', onKeydown);\n}",
   "example": "const release = trapFocus(modal);\ncloseButton.addEventListener('click', () => { release(); modal.hidden = true; });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L161"
  },
  {
   "name": "onClickOutside",
   "category": "dom",
   "description": "Close a menu or popup when the user clicks outside it or presses Escape. Returns a function that removes the listeners.",
   "params": [
    {
     "name": "el",
     "type": "HTMLElement",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "onOutside",
     "type": "(event: Event) => void",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "() => void",
   "code": "function onClickOutside(el, onOutside) {\n  const onPointer = (event) => {\n    if (!el.contains(event.target)) onOutside(event);\n  };\n  const onKey = (event) => {\n    if (event.key === 'Escape') onOutside(event);\n  };\n  document.addEventListener('pointerdown', onPointer, true);\n  document.addEventListener('keydown', onKey);\n  return () => {\n    document.removeEventListener('pointerdown', onPointer, true);\n    document.removeEventListener('keydown', onKey);\n  };\n}",
   "example": "const stop = onClickOutside(menu, () => { menu.hidden = true; stop(); });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L194"
  },
  {
   "name": "downloadFile",
   "category": "dom",
   "description": "Download text or JSON as a file, made in the browser with a Blob. Good for \"export orders as CSV\" buttons.",
   "params": [
    {
     "name": "content",
     "type": "string | Blob",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "filename",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "type",
     "type": "string",
     "optional": true,
     "default": "'text/plain;charset",
     "description": ""
    }
   ],
   "returns": "void",
   "code": "function downloadFile(content, filename, type = 'text/plain;charset=utf-8') {\n  const blob = content instanceof Blob ? content : new Blob([content], { type });\n  const url = URL.createObjectURL(blob);\n  const link = document.createElement('a');\n  link.href = url;\n  link.download = filename;\n  link.style.display = 'none';\n  document.body.append(link);\n  link.click();\n  link.remove();\n  setTimeout(() => URL.revokeObjectURL(url), 0);\n}",
   "example": "downloadFile('name,city\\nAli,Karachi', 'customers.csv', 'text/csv;charset=utf-8');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/dom.js#L218"
  },
  {
   "name": "sleep",
   "category": "async",
   "description": "Wait for a number of milliseconds. Pass an `AbortSignal` to stop waiting early (the promise then rejects with the abort reason).",
   "params": [
    {
     "name": "ms",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "{ signal?: AbortSignal }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<void>",
   "code": "function sleep(ms, { signal } = {}) {\n  return new Promise((resolve, reject) => {\n    if (signal?.aborted) return reject(signal.reason);\n    const timer = setTimeout(() => {\n      signal?.removeEventListener('abort', onAbort);\n      resolve();\n    }, ms);\n    function onAbort() {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }\n    signal?.addEventListener('abort', onAbort, { once: true });\n  });\n}",
   "example": "await sleep(500);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L1"
  },
  {
   "name": "withTimeout",
   "category": "async",
   "description": "Reject if a promise takes longer than `ms`. The error has the name `TimeoutError`, like `AbortSignal.timeout()` uses.",
   "params": [
    {
     "name": "promise",
     "type": "Promise<T>",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "ms",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "message",
     "type": "string",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<T>",
   "code": "function withTimeout(promise, ms, message = `Timed out after ${ms} ms`) {\n  let timer;\n  const timeout = new Promise((_, reject) => {\n    timer = setTimeout(() => reject(new DOMException(message, 'TimeoutError')), ms);\n  });\n  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));\n}",
   "example": "const data = await withTimeout(loadReport(), 5000);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L25"
  },
  {
   "name": "retry",
   "category": "async",
   "description": "Retry an async function with exponential backoff and jitter. Decide which errors are worth retrying with `shouldRetry`.",
   "params": [
    {
     "name": "fn",
     "type": "(attempt: number) => Promise<T>",
     "optional": false,
     "default": null,
     "description": "Receives the attempt number, starting at 1."
    },
    {
     "name": "options",
     "type": "{ retries?: number, delay?: number, maxDelay?: number, factor?: number, jitter?: boolean, shouldRetry?: (error: unknown, attempt: number) => boolean }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<T>",
   "code": "async function retry(fn, options = {}) {\n  const { retries = 3, delay = 300, maxDelay = 10000, factor = 2, jitter = true, shouldRetry = () => true } = options;\n  for (let attempt = 1; ; attempt++) {\n    try {\n      return await fn(attempt);\n    } catch (error) {\n      if (attempt > retries || !shouldRetry(error, attempt)) throw error;\n      let wait = Math.min(delay * factor ** (attempt - 1), maxDelay);\n      if (jitter) wait = wait / 2 + Math.random() * (wait / 2);\n      await new Promise((resolve) => setTimeout(resolve, wait));\n    }\n  }\n}",
   "example": "const user = await retry(() => api.getUser(42), { retries: 3, delay: 500 });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L44"
  },
  {
   "name": "mapLimit",
   "category": "async",
   "description": "Like `Promise.all(items.map(fn))` but with at most `limit` tasks running at the same time. Results keep the input order. Great for uploading files or calling a rate limited API.",
   "params": [
    {
     "name": "items",
     "type": "T[]",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "limit",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "fn",
     "type": "(item: T, index: number) => Promise<R>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<R[]>",
   "code": "async function mapLimit(items, limit, fn) {\n  const results = new Array(items.length);\n  let next = 0;\n  async function worker() {\n    while (next < items.length) {\n      const index = next++;\n      results[index] = await fn(items[index], index);\n    }\n  }\n  const workers = Array.from({ length: Math.min(Math.max(limit, 1), items.length) }, worker);\n  await Promise.all(workers);\n  return results;\n}",
   "example": "const pages = await mapLimit(urls, 3, (url) => fetch(url).then((r) => r.text()));",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L68"
  },
  {
   "name": "series",
   "category": "async",
   "description": "Run async tasks one after another and collect the results.",
   "params": [
    {
     "name": "tasks",
     "type": "(() => Promise<T>)[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<T[]>",
   "code": "async function series(tasks) {\n  const results = [];\n  for (const task of tasks) results.push(await task());\n  return results;\n}",
   "example": "await series([() => migrate(), () => seed(), () => warmCache()]);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L94"
  },
  {
   "name": "pollUntil",
   "category": "async",
   "description": "Check a condition again and again until it returns something truthy, for example until a payment status changes. Gives up after `timeout` ms.",
   "params": [
    {
     "name": "check",
     "type": "() => T | Promise<T>",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "{ interval?: number, timeout?: number }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<T>",
   "code": "async function pollUntil(check, { interval = 1000, timeout = 30000 } = {}) {\n  const deadline = Date.now() + timeout;\n  for (;;) {\n    const result = await check();\n    if (result) return result;\n    if (Date.now() + interval > deadline) {\n      throw new DOMException(`Condition not met within ${timeout} ms`, 'TimeoutError');\n    }\n    await new Promise((resolve) => setTimeout(resolve, interval));\n  }\n}",
   "example": "const paid = await pollUntil(async () => (await getOrder(42)).status === 'paid', { interval: 2000 });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L108"
  },
  {
   "name": "dedupe",
   "category": "async",
   "description": "Share one in-flight promise between callers with the same key, so ten components asking for the same data at once make one request.",
   "params": [
    {
     "name": "fn",
     "type": "F",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "getKey",
     "type": "(...args: Parameters<F>) => string",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "F",
   "code": "function dedupe(fn, getKey = (...args) => JSON.stringify(args)) {\n  const inFlight = new Map();\n  return (...args) => {\n    const key = getKey(...args);\n    if (!inFlight.has(key)) {\n      const promise = Promise.resolve()\n        .then(() => fn(...args))\n        .finally(() => inFlight.delete(key));\n      inFlight.set(key, promise);\n    }\n    return inFlight.get(key);\n  };\n}",
   "example": "const getUser = dedupe((id) => fetch(`/api/users/${id}`).then((r) => r.json()));\nawait Promise.all([getUser(1), getUser(1)]); // one request",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L130"
  },
  {
   "name": "toResult",
   "category": "async",
   "description": "Turn a promise into a `[error, data]` pair so you can handle failures without try/catch blocks.",
   "params": [
    {
     "name": "promise",
     "type": "Promise<T>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<[unknown, undefined] | [null, T]>",
   "code": "async function toResult(promise) {\n  try {\n    return [null, await promise];\n  } catch (error) {\n    return [error ?? new Error('Rejected'), undefined];\n  }\n}",
   "example": "const [error, user] = await toResult(getUser(42));\nif (error) return showError(error);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L155"
  },
  {
   "name": "createDeferred",
   "category": "async",
   "description": "A promise you can resolve or reject from outside. `Promise.withResolvers()` does the same in newer runtimes; this works everywhere.",
   "params": [],
   "returns": "{ promise: Promise<T>, resolve: (value: T) => void, reject: (reason?: unknown) => void ",
   "code": "function createDeferred() {\n  let resolve;\n  let reject;\n  const promise = new Promise((res, rej) => {\n    resolve = res;\n    reject = rej;\n  });\n  return { promise, resolve, reject };\n}",
   "example": "const ready = createDeferred();\nsocket.onopen = () => ready.resolve();\nawait ready.promise;",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L173"
  },
  {
   "name": "settle",
   "category": "async",
   "description": "Wait for all promises and split the results into values and errors.",
   "params": [
    {
     "name": "promises",
     "type": "Promise<T>[]",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<{ values: T[], errors: unknown[] ",
   "code": "async function settle(promises) {\n  const results = await Promise.allSettled(promises);\n  return {\n    values: results.filter((r) => r.status === 'fulfilled').map((r) => r.value),\n    errors: results.filter((r) => r.status === 'rejected').map((r) => r.reason),\n  };\n}",
   "example": "const { values, errors } = await settle(files.map(upload));\nconsole.log(`${values.length} uploaded, ${errors.length} failed`);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/async.js#L193"
  },
  {
   "name": "fetchWithTimeout",
   "category": "fetch",
   "description": "`fetch` that gives up after `timeout` ms. Combines with your own `signal`, so a user can still cancel the request.",
   "params": [
    {
     "name": "url",
     "type": "RequestInfo | URL",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "RequestInit & { timeout?: number }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<Response>",
   "code": "function fetchWithTimeout(url, { timeout = 10000, signal, ...init } = {}) {\n  const timeoutSignal = AbortSignal.timeout(timeout);\n  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;\n  return fetch(url, { ...init, signal: combined });\n}",
   "example": "const res = await fetchWithTimeout('/api/products', { timeout: 5000 });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L1"
  },
  {
   "name": "parseRetryAfter",
   "category": "fetch",
   "description": "Read a `Retry-After` header (seconds or an HTTP date) as milliseconds. Returns `null` when the header is missing or invalid.",
   "params": [
    {
     "name": "value",
     "type": "string | null",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "now",
     "type": "number",
     "optional": true,
     "default": "Date.now()",
     "description": ""
    }
   ],
   "returns": "number | null",
   "code": "function parseRetryAfter(value, now = Date.now()) {\n  if (value == null || value.trim() === '') return null;\n  if (/^\\d+$/.test(value.trim())) return Number(value) * 1000;\n  const date = Date.parse(value);\n  return Number.isNaN(date) ? null : Math.max(date - now, 0);\n}",
   "example": "parseRetryAfter('120') // => 120000\nparseRetryAfter('nonsense') // => null",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L16"
  },
  {
   "name": "fetchWithRetry",
   "category": "fetch",
   "description": "`fetch` with retries for network errors, timeouts and the status codes that are worth retrying (408, 425, 429, 500, 502, 503, 504). Uses exponential backoff with jitter and honours `Retry-After`. Only retries safe methods unless you pass `retryUnsafe: true`.",
   "params": [
    {
     "name": "url",
     "type": "RequestInfo | URL",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "RequestInit & { retries?: number, delay?: number, maxDelay?: number, timeout?: number, retryUnsafe?: boolean, onRetry?: (info: { attempt: number, wait: number, error?: unknown, response?: Response }) => void }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<Response>",
   "code": "async function fetchWithRetry(url, options = {}) {\n  const { retries = 3, delay = 500, maxDelay = 15000, timeout = 10000, retryUnsafe = false, onRetry, signal, ...init } = options;\n  const method = (init.method ?? 'GET').toUpperCase();\n  const canRetry = retryUnsafe || ['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE'].includes(method);\n  const retryStatuses = new Set([408, 425, 429, 500, 502, 503, 504]);\n\n  for (let attempt = 1; ; attempt++) {\n    let response;\n    let error;\n    try {\n      const timeoutSignal = AbortSignal.timeout(timeout);\n      response = await fetch(url, { ...init, signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal });\n      if (!retryStatuses.has(response.status)) return response;\n    } catch (e) {\n      if (signal?.aborted) throw e;\n      error = e;\n    }\n    if (!canRetry || attempt > retries) {\n      if (response) return response;\n      throw error;\n    }\n    let wait = Math.min(delay * 2 ** (attempt - 1), maxDelay);\n    wait = wait / 2 + Math.random() * (wait / 2);\n    const header = response?.headers.get('retry-after');\n    if (header != null) {\n      const seconds = /^\\d+$/.test(header.trim()) ? Number(header) * 1000 : Date.parse(header) - Date.now();\n      if (Number.isFinite(seconds)) wait = Math.min(Math.max(seconds, 0), maxDelay);\n    }\n    onRetry?.({ attempt, wait, error, response });\n    await response?.body?.cancel();\n    await new Promise((resolve) => setTimeout(resolve, wait));\n  }\n}",
   "example": "const res = await fetchWithRetry('/api/rates', { retries: 3, timeout: 4000 });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L33"
  },
  {
   "name": "fetchJSON",
   "category": "fetch",
   "description": "GET JSON and throw a helpful error for non-2xx responses. The error has `status` and the parsed error `body` from the server.",
   "params": [
    {
     "name": "url",
     "type": "RequestInfo | URL",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "init",
     "type": "RequestInit",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<any>",
   "code": "async function fetchJSON(url, init = {}) {\n  // Headers accepts an object, an array of pairs or another Headers; spreading would lose the last two.\n  const headers = new Headers(init.headers);\n  if (!headers.has('Accept')) headers.set('Accept', 'application/json');\n  const response = await fetch(url, { ...init, headers });\n  const text = await response.text();\n  let body = text;\n  try {\n    body = text ? JSON.parse(text) : null;\n  } catch {\n    // Not JSON: keep the text so the caller can still read it.\n  }\n  if (!response.ok) {\n    const error = new Error(`HTTP ${response.status} ${response.statusText}`.trim());\n    error.name = 'HttpError';\n    Object.assign(error, { status: response.status, body });\n    throw error;\n  }\n  return body;\n}",
   "example": "const products = await fetchJSON('/api/products?category=shoes');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L78"
  },
  {
   "name": "postJSON",
   "category": "fetch",
   "description": "Send JSON with POST (or another method) and read the JSON reply. Throws for non-2xx responses with `status` and `body` on the error.",
   "params": [
    {
     "name": "url",
     "type": "RequestInfo | URL",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "data",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "init",
     "type": "RequestInit",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<any>",
   "code": "async function postJSON(url, data, init = {}) {\n  const headers = new Headers(init.headers);\n  for (const name of ['Content-Type', 'Accept']) {\n    if (!headers.has(name)) headers.set(name, 'application/json');\n  }\n  const response = await fetch(url, { method: 'POST', ...init, headers, body: JSON.stringify(data) });\n  const text = await response.text();\n  let body = text;\n  try {\n    body = text ? JSON.parse(text) : null;\n  } catch {\n    // Keep the raw text.\n  }\n  if (!response.ok) {\n    const error = new Error(`HTTP ${response.status} ${response.statusText}`.trim());\n    error.name = 'HttpError';\n    Object.assign(error, { status: response.status, body });\n    throw error;\n  }\n  return body;\n}",
   "example": "const order = await postJSON('/api/orders', { items, payment: 'cod' });",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L108"
  },
  {
   "name": "fetchAllPages",
   "category": "fetch",
   "description": "Collect every page of a paginated API. You tell it how to find the items and the next page URL in each response.",
   "params": [
    {
     "name": "firstUrl",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "{ getItems: (body: any) => T[], getNext: (body: any, response: Response) => string | null | undefined, maxPages?: number, init?: RequestInit }",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<T[]>",
   "code": "async function fetchAllPages(firstUrl, { getItems, getNext, maxPages = 100, init } = {}) {\n  const items = [];\n  let url = firstUrl;\n  for (let page = 0; url && page < maxPages; page++) {\n    const response = await fetch(url, init);\n    if (!response.ok) throw new Error(`HTTP ${response.status} on ${url}`);\n    const body = await response.json();\n    items.push(...getItems(body));\n    const next = getNext(body, response);\n    url = next ? new URL(next, url).href : null;\n  }\n  return items;\n}",
   "example": "const all = await fetchAllPages('/api/orders?page=1', {\n  getItems: (body) => body.data,\n  getNext: (body) => body.links.next,\n});",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L140"
  },
  {
   "name": "createApiClient",
   "category": "fetch",
   "description": "A tiny API client with a base URL, default headers (such as an auth token) and JSON in and out.",
   "params": [
    {
     "name": "baseUrl",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "{ headers?: Record<string, string> | (() => Record<string, string>) }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "{ get: (path: string, init?: RequestInit) => Promise<any>, post: (path: string, data?: unknown) => Promise<any>, put: (path: string, data?: unknown) => Promise<any>, patch: (path: string, data?: unknown) => Promise<any>, delete: (path: string) => Promise<any> ",
   "code": "function createApiClient(baseUrl, { headers = {} } = {}) {\n  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;\n  async function request(method, path, data, init = {}) {\n    // Later sources win: JSON defaults, then the client's headers, then this request's.\n    const merged = new Headers({ Accept: 'application/json' });\n    if (data !== undefined) merged.set('Content-Type', 'application/json');\n    for (const source of [typeof headers === 'function' ? headers() : headers, init.headers]) {\n      new Headers(source).forEach((value, name) => merged.set(name, value));\n    }\n    const response = await fetch(new URL(path.replace(/^\\//, ''), base), {\n      ...init,\n      method,\n      headers: merged,\n      body: data !== undefined ? JSON.stringify(data) : undefined,\n    });\n    const text = await response.text();\n    let body = text;\n    try {\n      body = text ? JSON.parse(text) : null;\n    } catch {\n      // Keep the raw text.\n    }\n    if (!response.ok) {\n      throw Object.assign(new Error(`HTTP ${response.status} on ${method} ${path}`), { name: 'HttpError', status: response.status, body });\n    }\n    return body;\n  }\n  return {\n    get: (path, init) => request('GET', path, undefined, init),\n    post: (path, data) => request('POST', path, data),\n    put: (path, data) => request('PUT', path, data),\n    patch: (path, data) => request('PATCH', path, data),\n    delete: (path) => request('DELETE', path),\n  };\n}",
   "example": "const api = createApiClient('https://api.example.com/v1/', { headers: () => ({ Authorization: `Bearer ${token}` }) });\nconst me = await api.get('me');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/fetch.js#L167"
  },
  {
   "name": "readJSON",
   "category": "storage",
   "description": "Read JSON from `localStorage` (or `sessionStorage`) with a fallback. Never throws: bad JSON, a missing key or blocked storage all return the fallback.",
   "params": [
    {
     "name": "key",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "fallback",
     "type": "T",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "storage",
     "type": "Storage",
     "optional": true,
     "default": "localStorage",
     "description": ""
    }
   ],
   "returns": "T",
   "code": "function readJSON(key, fallback, storage = globalThis.localStorage) {\n  try {\n    const raw = storage.getItem(key);\n    return raw === null ? fallback : JSON.parse(raw);\n  } catch {\n    return fallback;\n  }\n}",
   "example": "const cart = readJSON('cart', []);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L1"
  },
  {
   "name": "writeJSON",
   "category": "storage",
   "description": "Save a value as JSON. Returns `false` instead of throwing when storage is full or blocked (private mode, disabled cookies).",
   "params": [
    {
     "name": "key",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "value",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "storage",
     "type": "Storage",
     "optional": true,
     "default": "localStorage",
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function writeJSON(key, value, storage = globalThis.localStorage) {\n  try {\n    storage.setItem(key, JSON.stringify(value));\n    return true;\n  } catch {\n    return false;\n  }\n}",
   "example": "writeJSON('cart', [{ sku: 'KRT-01', qty: 2 }]);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L22"
  },
  {
   "name": "setWithExpiry",
   "category": "storage",
   "description": "Save a value that expires after `ttl` milliseconds, like a cache entry or a \"don't show this popup again today\" flag.",
   "params": [
    {
     "name": "key",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "value",
     "type": "unknown",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "ttl",
     "type": "number",
     "optional": false,
     "default": null,
     "description": "Milliseconds until it expires."
    },
    {
     "name": "storage",
     "type": "Storage",
     "optional": true,
     "default": "localStorage",
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function setWithExpiry(key, value, ttl, storage = globalThis.localStorage) {\n  try {\n    storage.setItem(key, JSON.stringify({ value, expires: Date.now() + ttl }));\n    return true;\n  } catch {\n    return false;\n  }\n}",
   "example": "setWithExpiry('promo-dismissed', true, 24 * 60 * 60 * 1000);",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L41"
  },
  {
   "name": "getWithExpiry",
   "category": "storage",
   "description": "Read a value saved with `setWithExpiry`. Expired entries are removed and the fallback is returned.",
   "params": [
    {
     "name": "key",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "fallback",
     "type": "T",
     "optional": true,
     "default": "null",
     "description": ""
    },
    {
     "name": "storage",
     "type": "Storage",
     "optional": true,
     "default": "localStorage",
     "description": ""
    }
   ],
   "returns": "T",
   "code": "function getWithExpiry(key, fallback = null, storage = globalThis.localStorage) {\n  try {\n    const raw = storage.getItem(key);\n    if (raw === null) return fallback;\n    const { value, expires } = JSON.parse(raw);\n    if (typeof expires !== 'number' || Date.now() >= expires) {\n      storage.removeItem(key);\n      return fallback;\n    }\n    return value;\n  } catch {\n    return fallback;\n  }\n}",
   "example": "if (!getWithExpiry('promo-dismissed', false)) showPromo();",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L61"
  },
  {
   "name": "removeByPrefix",
   "category": "storage",
   "description": "Remove every key that starts with a prefix, for example all keys your app saved, on logout.",
   "params": [
    {
     "name": "prefix",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "storage",
     "type": "Storage",
     "optional": true,
     "default": "localStorage",
     "description": ""
    }
   ],
   "returns": "number",
   "code": "function removeByPrefix(prefix, storage = globalThis.localStorage) {\n  const keys = [];\n  for (let i = 0; i < storage.length; i++) {\n    const key = storage.key(i);\n    if (key?.startsWith(prefix)) keys.push(key);\n  }\n  keys.forEach((key) => storage.removeItem(key));\n  return keys.length;\n}",
   "example": "removeByPrefix('myshop:'); // 3",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L87"
  },
  {
   "name": "isStorageAvailable",
   "category": "storage",
   "description": "Check that storage really works. Some browsers expose `localStorage` but throw on write (Safari private mode, blocked cookies, full quota).",
   "params": [
    {
     "name": "type",
     "type": "'localStorage' | 'sessionStorage'",
     "optional": true,
     "default": "'localStorage'",
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isStorageAvailable(type = 'localStorage') {\n  try {\n    const storage = globalThis[type];\n    const probe = '__storage_probe__';\n    storage.setItem(probe, probe);\n    storage.removeItem(probe);\n    return true;\n  } catch {\n    return false;\n  }\n}",
   "example": "if (!isStorageAvailable()) showNotice('Your cart will not be saved');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L106"
  },
  {
   "name": "getCookie",
   "category": "storage",
   "description": "Read a cookie by name. Returns `null` when it is not set. A cookie that is not valid percent-encoding (another script's `sale=50%`) is read as it is.",
   "params": [
    {
     "name": "name",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string | null",
   "code": "function getCookie(name) {\n  const decode = (text) => {\n    try {\n      return decodeURIComponent(text);\n    } catch {\n      return text;\n    }\n  };\n  for (const part of document.cookie.split(';')) {\n    const index = part.indexOf('=');\n    if (index < 0) continue;\n    if (decode(part.slice(0, index).trim()) === name) return decode(part.slice(index + 1).trim());\n  }\n  return null;\n}",
   "example": "const lang = getCookie('lang') ?? 'en';",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L126"
  },
  {
   "name": "setCookie",
   "category": "storage",
   "description": "Set a cookie with safe defaults: `path=/`, `SameSite=Lax`, and `Secure` on HTTPS. Pass `days` to keep it, or a negative number to delete it.",
   "params": [
    {
     "name": "name",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "{ days?: number, path?: string, sameSite?: 'Lax' | 'Strict' | 'None', secure?: boolean, domain?: string }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "void",
   "code": "function setCookie(name, value, options = {}) {\n  const { days, path = '/', sameSite = 'Lax', secure = globalThis.location?.protocol === 'https:', domain } = options;\n  let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=${path}; SameSite=${sameSite}`;\n  if (days !== undefined) cookie += `; max-age=${Math.round(days * 86400)}`;\n  if (domain) cookie += `; domain=${domain}`;\n  if (secure || sameSite === 'None') cookie += '; Secure';\n  document.cookie = cookie;\n}",
   "example": "setCookie('lang', 'ur', { days: 365 });\nsetCookie('lang', '', { days: -1 }); // delete",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/storage.js#L150"
  },
  {
   "name": "parseQuery",
   "category": "url",
   "description": "Read a query string into an object. Repeated keys become arrays.",
   "params": [
    {
     "name": "search",
     "type": "string",
     "optional": true,
     "default": "location.search",
     "description": "A query string or a full URL."
    }
   ],
   "returns": "Record<string, string | string[]>",
   "code": "function parseQuery(search = globalThis.location?.search ?? '') {\n  const query = search.includes('?') ? search.slice(search.indexOf('?') + 1) : search;\n  const out = {};\n  for (const [key, value] of new URLSearchParams(query.split('#')[0])) {\n    if (key in out) out[key] = [].concat(out[key], value);\n    else out[key] = value;\n  }\n  return out;\n}",
   "example": "parseQuery('?q=kurta&size=M&size=L') // => { q: 'kurta', size: ['M', 'L'] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L1"
  },
  {
   "name": "toQueryString",
   "category": "url",
   "description": "Build a query string from an object. Skips `null` and `undefined`, repeats keys for arrays, and encodes everything safely.",
   "params": [
    {
     "name": "params",
     "type": "Record<string, unknown>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function toQueryString(params) {\n  const search = new URLSearchParams();\n  for (const [key, value] of Object.entries(params)) {\n    if (value == null) continue;\n    for (const item of [].concat(value)) {\n      if (item != null) search.append(key, String(item));\n    }\n  }\n  return search.toString();\n}",
   "example": "toQueryString({ q: 'shalwar kameez', size: ['M', 'L'], page: null }) // => 'q=shalwar+kameez&size=M&size=L'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L18"
  },
  {
   "name": "updateQuery",
   "category": "url",
   "description": "Return a URL with some query parameters set or removed (`null` removes), keeping the rest. Relative URLs stay relative.",
   "params": [
    {
     "name": "url",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "changes",
     "type": "Record<string, string | number | boolean | null | undefined>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function updateQuery(url, changes) {\n  const isAbsolute = /^[a-z][a-z\\d+.-]*:/i.test(url);\n  const u = new URL(url, 'http://relative.invalid');\n  for (const [key, value] of Object.entries(changes)) {\n    if (value == null) u.searchParams.delete(key);\n    else u.searchParams.set(key, String(value));\n  }\n  return isAbsolute ? u.href : u.pathname + u.search + u.hash;\n}",
   "example": "updateQuery('/shop?page=2&sort=new', { page: 3, sort: null }) // => '/shop?page=3'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L37"
  },
  {
   "name": "buildUrl",
   "category": "url",
   "description": "Join a base URL, a path and query parameters without double slashes.",
   "params": [
    {
     "name": "base",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "path",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "params",
     "type": "Record<string, unknown>",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function buildUrl(base, path, params = {}) {\n  const url = new URL(path.replace(/^\\/+/, ''), base.endsWith('/') ? base : `${base}/`);\n  for (const [key, value] of Object.entries(params)) {\n    if (value != null) url.searchParams.set(key, String(value));\n  }\n  return url.href;\n}",
   "example": "buildUrl('https://api.example.com/v1/', '/orders', { status: 'cod' }) // => 'https://api.example.com/v1/orders?status=cod'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L56"
  },
  {
   "name": "isAbsoluteUrl",
   "category": "url",
   "description": "Check whether a string is an absolute URL (has a scheme like `https:`) or a protocol-relative one (`//cdn.example.com`).",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isAbsoluteUrl(value) {\n  return /^(?:[a-z][a-z\\d+.-]*:|\\/\\/)/i.test(value);\n}",
   "example": "isAbsoluteUrl('https://example.com') // => true\nisAbsoluteUrl('/checkout') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L73"
  },
  {
   "name": "getDomain",
   "category": "url",
   "description": "Get the domain of a URL without `www.`, for showing link sources.",
   "params": [
    {
     "name": "url",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function getDomain(url) {\n  return new URL(url).hostname.replace(/^www\\./, '');\n}",
   "example": "getDomain('https://www.daraz.pk/products/123') // => 'daraz.pk'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L86"
  },
  {
   "name": "isSafeRedirect",
   "category": "url",
   "description": "Check that a `?next=` or `?redirect=` value is safe to send a user to after login: it must stay on your own site. Blocks open redirects like `//evil.com` and `https://evil.com`.",
   "params": [
    {
     "name": "target",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "origin",
     "type": "string",
     "optional": true,
     "default": "location.origin",
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isSafeRedirect(target, origin = globalThis.location?.origin) {\n  if (typeof target !== 'string' || /[\\\\\\u0000-\\u001f]/.test(target)) return false;\n  try {\n    return new URL(target, origin).origin === new URL(origin).origin;\n  } catch {\n    return false;\n  }\n}",
   "example": "isSafeRedirect('/account/orders', 'https://shop.example.com') // => true\nisSafeRedirect('//evil.example', 'https://shop.example.com') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L97"
  },
  {
   "name": "whatsappLink",
   "category": "url",
   "description": "Make a WhatsApp click-to-chat link with a ready message. Pakistani numbers like `0300 1234567` are turned into the international `92...` form that wa.me needs.",
   "params": [
    {
     "name": "phone",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "message",
     "type": "string",
     "optional": true,
     "default": "''",
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function whatsappLink(phone, message = '') {\n  let digits = phone.replace(/\\D/g, '');\n  if (digits.startsWith('00')) digits = digits.slice(2);\n  if (digits.startsWith('0')) digits = `92${digits.slice(1)}`;\n  if (digits.length === 10 && digits.startsWith('3')) digits = `92${digits}`;\n  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;\n}",
   "example": "whatsappLink('0300 1234567', 'Is this in stock?') // => 'https://wa.me/923001234567?text=Is%20this%20in%20stock%3F'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/url.js#L117"
  },
  {
   "name": "copyText",
   "category": "clipboard",
   "description": "Copy text to the clipboard. Uses the async Clipboard API and falls back to a hidden textarea with `execCommand('copy')` on older browsers and non-HTTPS pages. Resolves to `true` when the copy worked.",
   "params": [
    {
     "name": "text",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<boolean>",
   "code": "async function copyText(text) {\n  try {\n    if (globalThis.isSecureContext !== false && navigator.clipboard?.writeText) {\n      await navigator.clipboard.writeText(text);\n      return true;\n    }\n  } catch {\n    // Permission denied or not focused: try the fallback below.\n  }\n  const textarea = document.createElement('textarea');\n  textarea.value = text;\n  textarea.setAttribute('readonly', '');\n  textarea.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';\n  document.body.append(textarea);\n  const selection = document.getSelection();\n  const previous = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;\n  textarea.select();\n  let ok = false;\n  try {\n    ok = document.execCommand('copy');\n  } catch {\n    ok = false;\n  }\n  textarea.remove();\n  if (previous && selection) {\n    selection.removeAllRanges();\n    selection.addRange(previous);\n  }\n  return ok;\n}",
   "example": "button.addEventListener('click', async () => {\n  if (await copyText(orderId)) button.textContent = 'Copied';\n});",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/clipboard.js#L1"
  },
  {
   "name": "readClipboardText",
   "category": "clipboard",
   "description": "Read text from the clipboard. Browsers ask the user for permission; resolves to `null` when reading is not allowed or not supported.",
   "params": [],
   "returns": "Promise<string | null>",
   "code": "async function readClipboardText() {\n  try {\n    return (await navigator.clipboard?.readText()) ?? null;\n  } catch {\n    return null;\n  }\n}",
   "example": "const pasted = await readClipboardText();\nif (pasted) trackingInput.value = pasted.trim();",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/clipboard.js#L43"
  },
  {
   "name": "copyRichText",
   "category": "clipboard",
   "description": "Copy rich HTML together with a plain text version, so pasting into Gmail or Word keeps formatting and pasting into a code editor stays clean. Falls back to plain text when `ClipboardItem` is not supported.",
   "params": [
    {
     "name": "html",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "plainText",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "Promise<boolean>",
   "code": "async function copyRichText(html, plainText) {\n  try {\n    if (typeof ClipboardItem === 'function' && navigator.clipboard?.write) {\n      await navigator.clipboard.write([\n        new ClipboardItem({\n          'text/html': new Blob([html], { type: 'text/html' }),\n          'text/plain': new Blob([plainText], { type: 'text/plain' }),\n        }),\n      ]);\n      return true;\n    }\n    await navigator.clipboard.writeText(plainText);\n    return true;\n  } catch {\n    return false;\n  }\n}",
   "example": "await copyRichText('<b>Order #42</b> shipped', 'Order #42 shipped');",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/clipboard.js#L59"
  },
  {
   "name": "bindCopyButtons",
   "category": "clipboard",
   "description": "Wire up every `[data-copy]` button on the page: clicking copies the attribute value, or the text of the element named by `data-copy-target`, and briefly shows \"Copied\". Returns a function that removes the handler.",
   "params": [
    {
     "name": "root",
     "type": "ParentNode",
     "optional": true,
     "default": "document",
     "description": ""
    },
    {
     "name": "options",
     "type": "{ label?: string, duration?: number }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "() => void",
   "code": "function bindCopyButtons(root = document, { label = 'Copied', duration = 1500 } = {}) {\n  const onClick = async (event) => {\n    const button = event.target.closest?.('[data-copy], [data-copy-target]');\n    if (!button || !root.contains(button)) return;\n    const target = button.dataset.copyTarget ? document.querySelector(button.dataset.copyTarget) : null;\n    const text = target ? (target.value ?? target.textContent) : button.dataset.copy;\n    if (text == null) return;\n    let ok = false;\n    try {\n      await navigator.clipboard.writeText(text.trim());\n      ok = true;\n    } catch {\n      ok = false;\n    }\n    if (!ok) return;\n    const original = button.textContent;\n    button.textContent = label;\n    button.setAttribute('aria-live', 'polite');\n    setTimeout(() => {\n      button.textContent = original;\n    }, duration);\n  };\n  root.addEventListener('click', onClick);\n  return () => root.removeEventListener('click', onClick);\n}",
   "example": "// <button data-copy=\"PK36SCBL0000001123456702\">Copy IBAN</button>\n// <button data-copy-target=\"#coupon\">Copy code</button>\nbindCopyButtons();",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/clipboard.js#L87"
  },
  {
   "name": "debounce",
   "category": "functions",
   "description": "Wait until calls stop for `wait` ms, then run once with the last arguments. Ideal for search boxes and resize handlers. Comes with `cancel()` and `flush()`.",
   "params": [
    {
     "name": "fn",
     "type": "F",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "wait",
     "type": "number",
     "optional": false,
     "default": null,
     "description": "Milliseconds of quiet before running."
    }
   ],
   "returns": "F & { cancel: () => void, flush: () => void ",
   "code": "function debounce(fn, wait) {\n  let timer;\n  let lastArgs;\n  let lastThis;\n  const run = () => {\n    timer = undefined;\n    fn.apply(lastThis, lastArgs);\n  };\n  function debounced(...args) {\n    lastArgs = args;\n    lastThis = this;\n    clearTimeout(timer);\n    timer = setTimeout(run, wait);\n  }\n  debounced.cancel = () => {\n    clearTimeout(timer);\n    timer = undefined;\n  };\n  debounced.flush = () => {\n    if (timer !== undefined) {\n      clearTimeout(timer);\n      run();\n    }\n  };\n  return debounced;\n}",
   "example": "const search = debounce((q) => console.log('search', q), 300);\ninput.addEventListener('input', (e) => search(e.target.value));",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L1"
  },
  {
   "name": "throttle",
   "category": "functions",
   "description": "Run at most once every `wait` ms: right away on the first call, then once more at the end of the window with the latest arguments. Good for scroll and mousemove handlers.",
   "params": [
    {
     "name": "fn",
     "type": "F",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "wait",
     "type": "number",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "F & { cancel: () => void ",
   "code": "function throttle(fn, wait) {\n  let last = 0;\n  let timer;\n  let pendingArgs;\n  let pendingThis;\n  function throttled(...args) {\n    const now = Date.now();\n    const remaining = wait - (now - last);\n    if (remaining <= 0) {\n      clearTimeout(timer);\n      timer = undefined;\n      last = now;\n      fn.apply(this, args);\n      return;\n    }\n    pendingArgs = args;\n    pendingThis = this;\n    timer ??= setTimeout(() => {\n      timer = undefined;\n      last = Date.now();\n      fn.apply(pendingThis, pendingArgs);\n    }, remaining);\n  }\n  throttled.cancel = () => {\n    clearTimeout(timer);\n    timer = undefined;\n    last = 0;\n  };\n  return throttled;\n}",
   "example": "window.addEventListener('scroll', throttle(updateProgressBar, 100));",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L40"
  },
  {
   "name": "once",
   "category": "functions",
   "description": "Make a function that only runs the first time and then keeps returning that first result. Good for one-time setup.",
   "params": [
    {
     "name": "fn",
     "type": "F",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "F",
   "code": "function once(fn) {\n  let done = false;\n  let result;\n  return function (...args) {\n    if (!done) {\n      done = true;\n      result = fn.apply(this, args);\n    }\n    return result;\n  };\n}",
   "example": "const init = once(() => Math.random());\ninit() === init() // => true",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L82"
  },
  {
   "name": "memoize",
   "category": "functions",
   "description": "Cache results by argument. The cache key is the first argument by default; pass `getKey` for several arguments. `maxSize` drops the oldest entries so the cache cannot grow forever.",
   "params": [
    {
     "name": "fn",
     "type": "F",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "options",
     "type": "{ getKey?: (...args: Parameters<F>) => unknown, maxSize?: number }",
     "optional": true,
     "default": null,
     "description": ""
    }
   ],
   "returns": "F & { cache: Map<unknown, ReturnType<F>> ",
   "code": "function memoize(fn, { getKey = (first) => first, maxSize = Infinity } = {}) {\n  const cache = new Map();\n  function memoized(...args) {\n    const key = getKey(...args);\n    if (cache.has(key)) {\n      const value = cache.get(key);\n      cache.delete(key);\n      cache.set(key, value);\n      return value;\n    }\n    const value = fn.apply(this, args);\n    cache.set(key, value);\n    if (cache.size > maxSize) cache.delete(cache.keys().next().value);\n    return value;\n  }\n  memoized.cache = cache;\n  return memoized;\n}",
   "example": "const slowSquare = (n) => n * n;\nconst fastSquare = memoize(slowSquare);\nfastSquare(9) // => 81",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L104"
  },
  {
   "name": "pipe",
   "category": "functions",
   "description": "Chain functions left to right: the output of each is the input of the next.",
   "params": [
    {
     "name": "fns",
     "type": "...((value: any) => any)",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "(value: any) => any",
   "code": "function pipe(...fns) {\n  return (value) => fns.reduce((acc, fn) => fn(acc), value);\n}",
   "example": "pipe((s) => s.trim(), (s) => s.toUpperCase())('  cod  ') // => 'COD'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L136"
  },
  {
   "name": "curry",
   "category": "functions",
   "description": "Turn a function of several arguments into a chain of calls, each taking one or more arguments, until all are given.",
   "params": [
    {
     "name": "fn",
     "type": "(...args: any[]) => any",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "(...args: any[]) => any",
   "code": "function curry(fn) {\n  return function curried(...args) {\n    return args.length >= fn.length ? fn.apply(this, args) : (...more) => curried.apply(this, [...args, ...more]);\n  };\n}",
   "example": "const addTax = curry((rate, amount) => amount * (1 + rate));\naddTax(0.18)(1000) // => 1180",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L147"
  },
  {
   "name": "rafThrottle",
   "category": "functions",
   "description": "Throttle to one call per animation frame, for smooth scroll, drag and pointer handlers. The latest arguments win.",
   "params": [
    {
     "name": "fn",
     "type": "F",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "F & { cancel: () => void ",
   "code": "function rafThrottle(fn) {\n  let frame = null;\n  let lastArgs;\n  function throttled(...args) {\n    lastArgs = args;\n    if (frame !== null) return;\n    frame = requestAnimationFrame(() => {\n      frame = null;\n      fn(...lastArgs);\n    });\n  }\n  throttled.cancel = () => {\n    if (frame !== null) cancelAnimationFrame(frame);\n    frame = null;\n  };\n  return throttled;\n}",
   "example": "window.addEventListener('pointermove', rafThrottle((e) => moveTooltip(e.clientX, e.clientY)));",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/functions.js#L162"
  },
  {
   "name": "isEmail",
   "category": "validation",
   "description": "A practical email check: one `@`, a dot in the domain, no spaces, sane lengths. Good for forms; send a confirmation email to be sure.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isEmail(value) {\n  if (typeof value !== 'string' || value.length > 254) return false;\n  const match = /^([^\\s@]+)@([^\\s@]+\\.[^\\s@.]{2,})$/.exec(value);\n  if (!match) return false;\n  const [, local, domain] = match;\n  return local.length <= 64 && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') && !domain.includes('..');\n}",
   "example": "isEmail('ali@example.com') // => true\nisEmail('ali@example') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L1"
  },
  {
   "name": "isHttpUrl",
   "category": "validation",
   "description": "Check for an `http:` or `https:` URL with a host. Uses the URL parser, so it matches what browsers accept.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "protocols",
     "type": "string[]",
     "optional": true,
     "default": "['http:', 'https:'",
     "description": "]"
    }
   ],
   "returns": "boolean",
   "code": "function isHttpUrl(value, protocols = ['http:', 'https:']) {\n  try {\n    const url = new URL(value);\n    return protocols.includes(url.protocol) && url.hostname !== '';\n  } catch {\n    return false;\n  }\n}",
   "example": "isHttpUrl('https://www.asimsaleem.dev') // => true\nisHttpUrl('javascript:alert(1)') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L18"
  },
  {
   "name": "passwordStrength",
   "category": "validation",
   "description": "Score a password from 0 to 4 and list what is missing, for a strength meter next to the password field.",
   "params": [
    {
     "name": "password",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "{ score: 0 | 1 | 2 | 3 | 4, missing: string[] ",
   "code": "function passwordStrength(password) {\n  const checks = {\n    length: password.length >= 10,\n    uppercase: /\\p{Lu}/u.test(password) && /\\p{Ll}/u.test(password),\n    number: /\\d/.test(password),\n    symbol: /[^\\p{L}\\d\\s]/u.test(password),\n  };\n  const missing = Object.keys(checks).filter((key) => !checks[key]);\n  let score = 4 - missing.length;\n  if (password.length < 8 || /^(.)\\1+$/.test(password)) score = 0;\n  return { score: Math.max(score, 0), missing };\n}",
   "example": "passwordStrength('karachi') // => { score: 0, missing: ['length', 'uppercase', 'number', 'symbol'] }\npasswordStrength('Karachi#2026!') // => { score: 4, missing: [] }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L37"
  },
  {
   "name": "isCNIC",
   "category": "validation",
   "description": "Validate a Pakistani CNIC (NADRA computerized national identity card) number: 13 digits, with or without dashes (`42101-1234567-1`). The first digit is the province code (1 to 7).",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isCNIC(value) {\n  return /^[1-7]\\d{4}(-?)\\d{7}\\1\\d$/.test(String(value).trim());\n}",
   "example": "isCNIC('42101-1234567-1') // => true\nisCNIC('4210112345671') // => true\nisCNIC('42101-123456-1') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L59"
  },
  {
   "name": "formatCNIC",
   "category": "validation",
   "description": "Format 13 CNIC digits as `XXXXX-XXXXXXX-X`, for example while the user types. Extra characters are dropped.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string",
   "code": "function formatCNIC(value) {\n  const digits = String(value).replace(/\\D/g, '').slice(0, 13);\n  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join('-');\n}",
   "example": "formatCNIC('4210112345671') // => '42101-1234567-1'\nformatCNIC('42101123') // => '42101-123'",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L74"
  },
  {
   "name": "isPakistaniMobile",
   "category": "validation",
   "description": "Validate a Pakistani mobile number in any common form: `03001234567`, `0300-1234567`, `+92 300 1234567`, `923001234567`, `00923001234567`.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isPakistaniMobile(value) {\n  const compact = String(value).replace(/[\\s\\-().]/g, '');\n  return /^(?:\\+92|0092|92|0)3\\d{9}$/.test(compact);\n}",
   "example": "isPakistaniMobile('0300-1234567') // => true\nisPakistaniMobile('+92 345 1234567') // => true\nisPakistaniMobile('021-34567890') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L88"
  },
  {
   "name": "toE164PK",
   "category": "validation",
   "description": "Convert a Pakistani mobile number to E.164 (`+923001234567`) for SMS and WhatsApp APIs. Returns `null` when it is not a valid mobile number.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "string | null",
   "code": "function toE164PK(value) {\n  const compact = String(value).replace(/[\\s\\-().]/g, '');\n  const match = /^(?:\\+92|0092|92|0)(3\\d{9})$/.exec(compact);\n  return match ? `+92${match[1]}` : null;\n}",
   "example": "toE164PK('0300-1234567') // => '+923001234567'\ntoE164PK('12345') // => null",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L103"
  },
  {
   "name": "isPakistanIBAN",
   "category": "validation",
   "description": "Validate a Pakistani IBAN (`PK36SCBL0000001123456702`): 24 characters, a 4-letter bank code and a correct ISO 7064 mod-97 check. Spaces are allowed.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isPakistanIBAN(value) {\n  const iban = String(value).replace(/\\s+/g, '').toUpperCase();\n  if (!/^PK\\d{2}[A-Z]{4}\\d{16}$/.test(iban)) return false;\n  const rearranged = iban.slice(4) + iban.slice(0, 4);\n  const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));\n  let remainder = 0;\n  for (const digit of numeric) remainder = (remainder * 10 + Number(digit)) % 97;\n  return remainder === 1;\n}",
   "example": "isPakistanIBAN('PK36 SCBL 0000 0011 2345 6702') // => true\nisPakistanIBAN('PK37SCBL0000001123456702') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L118"
  },
  {
   "name": "isLuhnValid",
   "category": "validation",
   "description": "Luhn checksum for card numbers (and other IDs that use it). Spaces and dashes are ignored.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isLuhnValid(value) {\n  const digits = String(value).replace(/[\\s-]/g, '');\n  if (!/^\\d{2,19}$/.test(digits)) return false;\n  let sum = 0;\n  for (let i = 0; i < digits.length; i++) {\n    let d = Number(digits[digits.length - 1 - i]);\n    if (i % 2 === 1) {\n      d *= 2;\n      if (d > 9) d -= 9;\n    }\n    sum += d;\n  }\n  return sum % 10 === 0;\n}",
   "example": "isLuhnValid('4111 1111 1111 1111') // => true\nisLuhnValid('4111 1111 1111 1112') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L138"
  },
  {
   "name": "isPakistanPostalCode",
   "category": "validation",
   "description": "Check for a 5-digit Pakistani postal code (Karachi 74000, Lahore 54000, Islamabad 44000).",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isPakistanPostalCode(value) {\n  return /^[1-9]\\d{4}$/.test(String(value).trim());\n}",
   "example": "isPakistanPostalCode('74200') // => true\nisPakistanPostalCode('7420') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L162"
  },
  {
   "name": "isHexColor",
   "category": "validation",
   "description": "Check for a CSS hex colour: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isHexColor(value) {\n  return /^#(?:[\\da-f]{3,4}|[\\da-f]{6}|[\\da-f]{8})$/i.test(value);\n}",
   "example": "isHexColor('#01411C') // => true\nisHexColor('#12345') // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L175"
  },
  {
   "name": "isJSON",
   "category": "validation",
   "description": "Check whether a string is valid JSON.",
   "params": [
    {
     "name": "value",
     "type": "string",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "boolean",
   "code": "function isJSON(value) {\n  if (typeof value !== 'string') return false;\n  try {\n    JSON.parse(value);\n    return true;\n  } catch {\n    return false;\n  }\n}",
   "example": "isJSON('{\"ok\":true}') // => true\nisJSON(\"{'ok':true}\") // => false",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L187"
  },
  {
   "name": "validate",
   "category": "validation",
   "description": "Run a set of rules over form data and collect error messages per field. Each rule returns `true` when the value is fine or an error message.",
   "params": [
    {
     "name": "data",
     "type": "Record<string, unknown>",
     "optional": false,
     "default": null,
     "description": ""
    },
    {
     "name": "rules",
     "type": "Record<string, ((value: any, data: Record<string, unknown>) => true | string)[]>",
     "optional": false,
     "default": null,
     "description": ""
    }
   ],
   "returns": "{ valid: boolean, errors: Record<string, string[]> ",
   "code": "function validate(data, rules) {\n  const errors = {};\n  for (const [field, fieldRules] of Object.entries(rules)) {\n    for (const rule of fieldRules) {\n      const result = rule(data[field], data);\n      if (result !== true) (errors[field] ??= []).push(String(result));\n    }\n  }\n  return { valid: Object.keys(errors).length === 0, errors };\n}",
   "example": "const required = (v) => (v ? true : 'This field is required');\nvalidate({ name: '' }, { name: [required] }) // => { valid: false, errors: { name: ['This field is required'] } }",
   "source": "https://github.com/asimcreative/javascript-snippets/blob/main/src/validation.js#L205"
  }
 ]
};
