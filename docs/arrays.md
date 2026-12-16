# Arrays snippets

Chunk, dedupe, group, partition, sort and sum arrays without a utility library. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/arrays.test.js`](../tests/arrays.test.js).

Source: [`src/arrays.js`](../src/arrays.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#arrays)

| Snippet | What it does |
| --- | --- |
| [`chunk`](#chunk) | Split an array into smaller arrays of a fixed size. |
| [`unique`](#unique) | Remove duplicate values, keeping the first of each. |
| [`uniqueBy`](#uniqueby) | Remove duplicates by a key, such as an id or an email address. |
| [`groupBy`](#groupby) | Group items into an object of arrays by a key. |
| [`countBy`](#countby) | Count how many items fall under each key. |
| [`partition`](#partition) | Split an array in two: items that pass the test, and items that do not. |
| [`zip`](#zip) | Pair up items from several arrays by index. |
| [`range`](#range) | Make an array of numbers from `start` up to, but not including, `end`. |
| [`shuffle`](#shuffle) | Shuffle a copy of an array with the Fisher-Yates algorithm. |
| [`difference`](#difference) | Items that are in the first array but not in the second. |
| [`intersection`](#intersection) | Items that are in both arrays, without duplicates. |
| [`sortBy`](#sortby) | Sort a copy of an array by a key, ascending or descending. |
| [`sumBy`](#sumby) | Add up a number taken from each item, such as order totals. |

## chunk

Split an array into smaller arrays of a fixed size. The last chunk holds whatever is left over.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `size` | `number` | Items per chunk, a whole number of 1 or more. |

Returns `T[][]`.

```js
function chunk(items, size) {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('size must be a whole number of 1 or more');
  }
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}
```

Example:

```js
chunk([1, 2, 3, 4, 5], 2) // => [[1, 2], [3, 4], [5]]
```

## unique

Remove duplicate values, keeping the first of each. Uses `Set`, so `NaN` is treated as equal to itself and objects are compared by reference.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |

Returns `T[]`.

```js
function unique(items) {
  return [...new Set(items)];
}
```

Example:

```js
unique([3, 1, 3, 2, 1]) // => [3, 1, 2]
```

## uniqueBy

Remove duplicates by a key, such as an id or an email address. The first item with each key wins.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `getKey` | `(item: T) => unknown` |  |

Returns `T[]`.

```js
function uniqueBy(items, getKey) {
  const seen = new Set();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
```

Example:

```js
uniqueBy([{ id: 1, n: 'a' }, { id: 1, n: 'b' }, { id: 2, n: 'c' }], (x) => x.id)
// => [{ id: 1, n: 'a' }, { id: 2, n: 'c' }]
```

## groupBy

Group items into an object of arrays by a key. Works like `Object.groupBy` but returns a plain object in every runtime.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `getKey` | `(item: T) => string` |  |

Returns `Record<string, T[]>`.

```js
function groupBy(items, getKey) {
  const groups = {};
  for (const item of items) {
    const key = getKey(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}
```

Example:

```js
groupBy(['Lahore', 'Karachi', 'Larkana'], (c) => c[0])
// => { L: ['Lahore', 'Larkana'], K: ['Karachi'] }
```

## countBy

Count how many items fall under each key.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `getKey` | `(item: T) => string` |  |

Returns `Record<string, number>`.

```js
function countBy(items, getKey) {
  const counts = {};
  for (const item of items) {
    const key = getKey(item);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
```

Example:

```js
countBy(['paid', 'cod', 'cod', 'paid', 'cod'], (s) => s) // => { paid: 2, cod: 3 }
```

## partition

Split an array in two: items that pass the test, and items that do not.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `test` | `(item: T) => boolean` |  |

Returns `[T[], T[]]`.

```js
function partition(items, test) {
  const pass = [];
  const fail = [];
  for (const item of items) (test(item) ? pass : fail).push(item);
  return [pass, fail];
}
```

Example:

```js
partition([1, 2, 3, 4, 5], (n) => n % 2 === 0) // => [[2, 4], [1, 3, 5]]
```

## zip

Pair up items from several arrays by index. Stops at the shortest array.

| Parameter | Type | Notes |
| --- | --- | --- |
| `arrays` | `...unknown[]` |  |

Returns `unknown[][]`.

```js
function zip(...arrays) {
  const length = Math.min(...arrays.map((a) => a.length));
  return Array.from({ length }, (_, i) => arrays.map((a) => a[i]));
}
```

Example:

```js
zip(['a', 'b', 'c'], [1, 2, 3]) // => [['a', 1], ['b', 2], ['c', 3]]
```

## range

Make an array of numbers from `start` up to, but not including, `end`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `start` | `number` |  |
| `end` | `number` |  |
| `step` | `number` | A positive or negative step, never 0. Optional, default `1`. |

Returns `number[]`.

```js
function range(start, end, step = 1) {
  if (step === 0) throw new RangeError('step cannot be 0');
  const length = Math.max(Math.ceil((end - start) / step), 0);
  return Array.from({ length }, (_, i) => start + i * step);
}
```

Example:

```js
range(0, 5) // => [0, 1, 2, 3, 4]
range(10, 0, -5) // => [10, 5]
```

## shuffle

Shuffle a copy of an array with the Fisher-Yates algorithm. Pass your own random function to get repeatable results in tests.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `random` | `() => number` | Returns a number in [0, 1). Optional, default `Math.random`. |

Returns `T[]`.

```js
function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
```

Example:

```js
shuffle([1, 2, 3, 4]) // [3, 1, 4, 2] (random)
```

## difference

Items that are in the first array but not in the second.

| Parameter | Type | Notes |
| --- | --- | --- |
| `a` | `T[]` |  |
| `b` | `T[]` |  |

Returns `T[]`.

```js
function difference(a, b) {
  const other = new Set(b);
  return a.filter((item) => !other.has(item));
}
```

Example:

```js
difference([1, 2, 3, 4], [2, 4]) // => [1, 3]
```

## intersection

Items that are in both arrays, without duplicates.

| Parameter | Type | Notes |
| --- | --- | --- |
| `a` | `T[]` |  |
| `b` | `T[]` |  |

Returns `T[]`.

```js
function intersection(a, b) {
  const other = new Set(b);
  return [...new Set(a)].filter((item) => other.has(item));
}
```

Example:

```js
intersection([1, 2, 2, 3], [2, 3, 4]) // => [2, 3]
```

## sortBy

Sort a copy of an array by a key, ascending or descending. Strings are compared with `localeCompare`, so accents and case sort naturally.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `getKey` | `(item: T) => string \| number` |  |
| `order` | `'asc' \| 'desc'` | Optional, default `'asc'`. |

Returns `T[]`.

```js
function sortBy(items, getKey, order = 'asc') {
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
```

Example:

```js
sortBy([{ n: 'b' }, { n: 'a' }], (x) => x.n) // => [{ n: 'a' }, { n: 'b' }]
sortBy([3, 10, 2], (x) => x, 'desc') // => [10, 3, 2]
```

## sumBy

Add up a number taken from each item, such as order totals.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `T[]` |  |
| `getValue` | `(item: T) => number` |  |

Returns `number`.

```js
function sumBy(items, getValue) {
  return items.reduce((total, item) => total + getValue(item), 0);
}
```

Example:

```js
sumBy([{ qty: 2 }, { qty: 3 }], (x) => x.qty) // => 5
```
