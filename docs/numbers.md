# Numbers snippets

Rounding that behaves, lakh and crore formatting, compact numbers and locale-aware parsing. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/numbers.test.js`](../tests/numbers.test.js).

Source: [`src/numbers.js`](../src/numbers.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#numbers)

| Snippet | What it does |
| --- | --- |
| [`clamp`](#clamp) | Keep a number between a minimum and a maximum. |
| [`roundTo`](#roundto) | Round to a number of decimal places without the usual floating point surprises (`1.005` rounds to `1.01`, not `1`). |
| [`randomInt`](#randomint) | A random whole number between `min` and `max`, both included. |
| [`average`](#average) | Average of a list of numbers. |
| [`median`](#median) | Median (middle value) of a list of numbers. |
| [`formatLakh`](#formatlakh) | Format a number in lakh and crore grouping (12,34,56,789), the way prices and salaries are written in Pakistan and India. |
| [`toLakhCrore`](#tolakhcrore) | Say a large amount in words with lakh and crore, as used in Pakistani property, car and salary listings. |
| [`formatCompact`](#formatcompact) | Short, human friendly numbers like 1.2K, 3.4M, using the browser's locale rules. |
| [`parseLocaleNumber`](#parselocalenumber) | Turn a number written for a locale back into a JavaScript number. |
| [`percentOf`](#percentof) | Percentage of a part out of a total, rounded. |

## clamp

Keep a number between a minimum and a maximum.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `number` |  |
| `min` | `number` |  |
| `max` | `number` |  |

Returns `number`.

```js
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
```

Example:

```js
clamp(15, 0, 10) // => 10
clamp(-3, 0, 10) // => 0
```

## roundTo

Round to a number of decimal places without the usual floating point surprises (`1.005` rounds to `1.01`, not `1`). Works for very small and very large numbers too, which JavaScript writes as `1e-7` or `1e+21`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `number` |  |
| `decimals` | `number` | Optional, default `0`. |

Returns `number`.

```js
function roundTo(value, decimals = 0) {
  const sign = Math.sign(value) || 1;
  // Move the decimal point by editing the exponent, so no multiplication
  // error creeps in. String(n) may already use exponent notation.
  const shift = (n, places) => {
    const [mantissa, exponent = '0'] = String(n).split('e');
    return Number(`${mantissa}e${Number(exponent) + places}`);
  };
  return sign * shift(Math.round(shift(Math.abs(value), decimals)), -decimals);
}
```

Example:

```js
roundTo(1.005, 2) // => 1.01
roundTo(1234.5678, -2) // => 1200
roundTo(0.000000123, 8) // => 0.00000012
```

## randomInt

A random whole number between `min` and `max`, both included.

| Parameter | Type | Notes |
| --- | --- | --- |
| `min` | `number` |  |
| `max` | `number` |  |
| `random` | `() => number` | Optional, default `Math.random`. |

Returns `number`.

```js
function randomInt(min, max, random = Math.random) {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return Math.floor(random() * (hi - lo + 1)) + lo;
}
```

Example:

```js
randomInt(1, 6) // 4 (random dice roll)
```

## average

Average of a list of numbers. Returns `NaN` for an empty list.

| Parameter | Type | Notes |
| --- | --- | --- |
| `values` | `number[]` |  |

Returns `number`.

```js
function average(values) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN;
}
```

Example:

```js
average([4, 8, 6]) // => 6
```

## median

Median (middle value) of a list of numbers. The input is not changed.

| Parameter | Type | Notes |
| --- | --- | --- |
| `values` | `number[]` |  |

Returns `number`.

```js
function median(values) {
  if (!values.length) return NaN;
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
```

Example:

```js
median([7, 1, 3]) // => 3
median([1, 2, 3, 10]) // => 2.5
```

## formatLakh

Format a number in lakh and crore grouping (12,34,56,789), the way prices and salaries are written in Pakistan and India.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `number` |  |
| `decimals` | `number` | Maximum decimal places. Optional, default `0`. |

Returns `string`.

```js
function formatLakh(value, decimals = 0) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: decimals }).format(value);
}
```

Example:

```js
formatLakh(12345678) // => '1,23,45,678'
formatLakh(1500.756, 2) // => '1,500.76'
```

## toLakhCrore

Say a large amount in words with lakh and crore, as used in Pakistani property, car and salary listings.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `number` |  |
| `decimals` | `number` | Optional, default `2`. |

Returns `string`.

```js
function toLakhCrore(value, decimals = 2) {
  const fmt = (n) => new Intl.NumberFormat('en', { maximumFractionDigits: decimals }).format(n);
  const abs = Math.abs(value);
  if (abs >= 1e7) return `${fmt(value / 1e7)} crore`;
  if (abs >= 1e5) return `${fmt(value / 1e5)} lakh`;
  return fmt(value);
}
```

Example:

```js
toLakhCrore(4500000) // => '45 lakh'
toLakhCrore(12500000) // => '1.25 crore'
toLakhCrore(95000) // => '95,000'
```

## formatCompact

Short, human friendly numbers like 1.2K, 3.4M, using the browser's locale rules. Try `'ur'` for lakh and crore in Urdu.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `number` |  |
| `locale` | `string` | Optional, default `'en'`. |

Returns `string`.

```js
function formatCompact(value, locale = 'en') {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}
```

Example:

```js
formatCompact(1250) // => '1.3K'
formatCompact(2500000) // => '2.5M'
```

## parseLocaleNumber

Turn a number written for a locale back into a JavaScript number. It reads the group and decimal separators from `Intl`, so `1.234,5` works for German and `1,23,456.5` for Pakistan.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |
| `locale` | `string` | Optional, default `'en'`. |

Returns `number`.

```js
function parseLocaleNumber(text, locale = 'en') {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const cleaned = text
    .replaceAll(group, '')
    .replace(/[\s  ]/g, '')
    .replace(decimal, '.')
    .replace(/[^\d.-]/g, '');
  return cleaned ? Number(cleaned) : NaN;
}
```

Example:

```js
parseLocaleNumber('1,23,456.50') // => 123456.5
parseLocaleNumber('1.234,5', 'de-DE') // => 1234.5
```

## percentOf

Percentage of a part out of a total, rounded. Returns 0 when the total is 0.

| Parameter | Type | Notes |
| --- | --- | --- |
| `part` | `number` |  |
| `total` | `number` |  |
| `decimals` | `number` | Optional, default `0`. |

Returns `number`.

```js
function percentOf(part, total, decimals = 0) {
  if (!total) return 0;
  const factor = 10 ** decimals;
  return Math.round((part / total) * 100 * factor) / factor;
}
```

Example:

```js
percentOf(37, 120) // => 31
percentOf(1, 3, 1) // => 33.3
```
