# Strings snippets

Case conversion, Unicode-safe slugs and truncation, word counts in any language, HTML escaping and masking. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/strings.test.js`](../tests/strings.test.js).

Source: [`src/strings.js`](../src/strings.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#strings)

| Snippet | What it does |
| --- | --- |
| [`capitalize`](#capitalize) | Uppercase the first letter and leave the rest as it is. |
| [`titleCase`](#titlecase) | Title Case every word, keeping short joining words (and, of, the...) in lowercase unless they come first. |
| [`slugify`](#slugify) | Turn any text into a URL slug: lowercase, accents removed, words joined with hyphens. |
| [`words`](#words) | Split text into lowercase words, understanding camelCase, snake_case, kebab-case, acronyms and spaces. |
| [`camelCase`](#camelcase) | Convert text to camelCase. |
| [`kebabCase`](#kebabcase) | Convert text to kebab-case. |
| [`snakeCase`](#snakecase) | Convert text to snake_case. |
| [`truncate`](#truncate) | Shorten text to a maximum number of characters and add an ellipsis. |
| [`countWords`](#countwords) | Count words in any language with `Intl.Segmenter`. |
| [`escapeHtml`](#escapehtml) | Escape the five HTML special characters so user text is safe to put inside HTML or an attribute. |
| [`interpolate`](#interpolate) | Fill `{placeholders}` in a template from an object. |
| [`maskString`](#maskstring) | Hide all but the last few characters, for card numbers, phone numbers or CNICs on receipts. |
| [`isRtl`](#isrtl) | Check whether text is mostly right-to-left (Urdu, Arabic, Persian, Hebrew, Sindhi, Pashto), so you can set `dir="rtl"` on user content. |
| [`initials`](#initials) | Get initials from a name for avatars. |

## capitalize

Uppercase the first letter and leave the rest as it is.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
```

Example:

```js
capitalize('karachi') // => 'Karachi'
```

## titleCase

Title Case every word, keeping short joining words (and, of, the...) in lowercase unless they come first.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function titleCase(text) {
  const small = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to']);
  return text
    .toLowerCase()
    .split(/(\s+)/)
    .map((word, i) => (i > 0 && small.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('');
}
```

Example:

```js
titleCase('the state bank of pakistan') // => 'The State Bank of Pakistan'
```

## slugify

Turn any text into a URL slug: lowercase, accents removed, words joined with hyphens. Letters from other scripts (Urdu, Arabic, Chinese...) are kept, so Urdu titles still get readable slugs.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/\p{M}+/gu, (m, offset, s) => (/[a-z]/i.test(s[offset - 1] ?? '') ? '' : m))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .normalize('NFC');
}
```

Example:

```js
slugify('  Crème Brûlée & Chai, Lahore! ') // => 'creme-brulee-chai-lahore'
slugify('پاکستان زندہ باد') // => 'پاکستان-زندہ-باد'
```

## words

Split text into lowercase words, understanding camelCase, snake_case, kebab-case, acronyms and spaces. The case converters below use the same rules.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string[]`.

```js
function words(text) {
  return (
    text
      .replace(/([a-z\d])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  ).map((w) => w.toLowerCase());
}
```

Example:

```js
words('parseHTTPResponse_fast-mode') // => ['parse', 'http', 'response', 'fast', 'mode']
```

## camelCase

Convert text to camelCase.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function camelCase(text) {
  const parts = text
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  return parts
    .map((w) => w.toLowerCase())
    .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join('');
}
```

Example:

```js
camelCase('order_total amount') // => 'orderTotalAmount'
```

## kebabCase

Convert text to kebab-case.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function kebabCase(text) {
  const parts = text
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  return parts.map((w) => w.toLowerCase()).join('-');
}
```

Example:

```js
kebabCase('orderTotal Amount') // => 'order-total-amount'
```

## snakeCase

Convert text to snake_case.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function snakeCase(text) {
  const parts = text
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  return parts.map((w) => w.toLowerCase()).join('_');
}
```

Example:

```js
snakeCase('orderTotal-Amount') // => 'order_total_amount'
```

## truncate

Shorten text to a maximum number of characters and add an ellipsis. It counts graphemes with `Intl.Segmenter`, so emoji and accented letters are never cut in half.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |
| `max` | `number` | Maximum length, ellipsis included. |
| `ellipsis` | `string` | Optional, default `'…'`. |

Returns `string`.

```js
function truncate(text, max, ellipsis = '…') {
  const graphemes = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);
  if (graphemes.length <= max) return text;
  const room = Math.max(max - [...ellipsis].length, 0);
  return graphemes.slice(0, room).join('').trimEnd() + ellipsis;
}
```

Example:

```js
truncate('Free delivery across Pakistan', 13) // => 'Free deliver…'
truncate('Hi 👋🏽 there', 5) // => 'Hi 👋🏽…'
```

## countWords

Count words in any language with `Intl.Segmenter`. Works for Urdu and other scripts where a simple split on spaces is not enough.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |
| `locale` | `string` | Optional, default `'en'`. |

Returns `number`.

```js
function countWords(text, locale = 'en') {
  let count = 0;
  for (const part of new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)) {
    if (part.isWordLike) count++;
  }
  return count;
}
```

Example:

```js
countWords("It's a COD order, isn't it?") // => 6
countWords('میرا نام علی ہے', 'ur') // => 4
```

## escapeHtml

Escape the five HTML special characters so user text is safe to put inside HTML or an attribute.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}
```

Example:

```js
escapeHtml('<b title="x">Tom & Jerry\'s</b>')
// => '&lt;b title=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/b&gt;'
```

## interpolate

Fill `{placeholders}` in a template from an object. Unknown names are left untouched so mistakes are easy to see.

| Parameter | Type | Notes |
| --- | --- | --- |
| `template` | `string` |  |
| `values` | `Record<string, unknown>` |  |

Returns `string`.

```js
function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (Object.hasOwn(values, key) ? String(values[key]) : match));
}
```

Example:

```js
interpolate('Hi {name}, your order #{id} is on its way', { name: 'Sara', id: 42 })
// => 'Hi Sara, your order #42 is on its way'
```

## maskString

Hide all but the last few characters, for card numbers, phone numbers or CNICs on receipts. Separators such as spaces and dashes are kept.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |
| `visible` | `number` | Optional, default `4`. |
| `maskChar` | `string` | Optional, default `'•'`. |

Returns `string`.

```js
function maskString(text, visible = 4, maskChar = '•') {
  let remaining = text.replace(/[^\p{L}\p{N}]/gu, '').length - visible;
  return text.replace(/[\p{L}\p{N}]/gu, (ch) => (remaining-- > 0 ? maskChar : ch));
}
```

Example:

```js
maskString('0300-1234567', 3) // => '••••-••••567'
```

## isRtl

Check whether text is mostly right-to-left (Urdu, Arabic, Persian, Hebrew, Sindhi, Pashto), so you can set `dir="rtl"` on user content.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `boolean`.

```js
function isRtl(text) {
  const rtl = (text.match(/[֐-ࣿיִ-﷿ﹰ-﻿]/g) ?? []).length;
  const ltr = (text.match(/[A-Za-zÀ-ɏЀ-ӿ]/g) ?? []).length;
  return rtl > ltr;
}
```

Example:

```js
isRtl('آپ کا آرڈر') // => true
isRtl('Order 42 آرڈر') // => false
```

## initials

Get initials from a name for avatars.

| Parameter | Type | Notes |
| --- | --- | --- |
| `name` | `string` |  |
| `max` | `number` | Optional, default `2`. |

Returns `string`.

```js
function initials(name, max = 2) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => [...part][0].toUpperCase())
    .join('');
}
```

Example:

```js
initials('Muhammad Asim Saleem') // => 'MA'
initials('ayesha') // => 'A'
```
