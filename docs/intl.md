# Intl (PKR, Urdu, locales) snippets

Currency in PKR, Urdu dates and digits, relative time, lists, plurals and display names with the Intl APIs. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/intl.test.js`](../tests/intl.test.js).

Source: [`src/intl.js`](../src/intl.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#intl)

| Snippet | What it does |
| --- | --- |
| [`formatPKR`](#formatpkr) | Format an amount in Pakistani rupees. |
| [`formatCurrency`](#formatcurrency) | Format money in any currency and locale with `Intl.NumberFormat`. |
| [`formatDateTime`](#formatdatetime) | Format a date and time for Pakistan by default (`Asia/Karachi`, UTC+5), whatever time zone the visitor's device is in. |
| [`formatUrduDate`](#formaturdudate) | Format a date in Urdu, for example on invoices or SMS receipts. |
| [`timeAgo`](#timeago) | "3 minutes ago", "in 2 days", "yesterday": relative time in any language with `Intl.RelativeTimeFormat`, picking the best unit for you. |
| [`formatList`](#formatlist) | Join a list the way people write it: "a, b and c" or "a, b, or c", in any language. |
| [`pluralize`](#pluralize) | Pick the right word for a count with `Intl.PluralRules`, then build "1 item" / "3 items". |
| [`ordinal`](#ordinal) | English ordinal numbers: 1st, 2nd, 3rd, 11th, 22nd. |
| [`displayName`](#displayname) | Country, language or currency names in any language with `Intl.DisplayNames`, for dropdowns without a big data file. |
| [`naturalSort`](#naturalsort) | Sort strings for humans: locale aware, case insensitive, and with numbers in natural order (file2 before file10). |
| [`toUrduDigits`](#tourdudigits) | Write Western digits as Urdu (Eastern Arabic-Indic) digits: ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹. |
| [`toLatinDigits`](#tolatindigits) | Turn Urdu, Persian or Arabic digits back into 0-9, for example before validating a phone number typed on an Urdu keyboard. |

## formatPKR

Format an amount in Pakistani rupees. Shows paisa only when there are any. Pass `'ur-PK'` for Urdu text around the amount.

| Parameter | Type | Notes |
| --- | --- | --- |
| `amount` | `number` |  |
| `locale` | `string` | Optional, default `'en-PK'`. |

Returns `string`.

```js
function formatPKR(amount, locale = 'en-PK') {
  const hasPaisa = !Number.isInteger(Math.round(amount * 100) / 100);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: hasPaisa ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
```

Example:

```js
formatPKR(1500) // => 'Rs 1,500'
formatPKR(1500.5) // => 'Rs 1,500.50'
```

## formatCurrency

Format money in any currency and locale with `Intl.NumberFormat`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `amount` | `number` |  |
| `currency` | `string` | ISO 4217 code such as `USD`, `AED`, `SAR`, `GBP`. |
| `locale` | `string` | Optional, default `'en'`. |

Returns `string`.

```js
function formatCurrency(amount, currency, locale = 'en') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}
```

Example:

```js
formatCurrency(49.99, 'USD') // => '$49.99'
formatCurrency(250, 'AED', 'en-AE') // => 'AED 250.00'
```

## formatDateTime

Format a date and time for Pakistan by default (`Asia/Karachi`, UTC+5), whatever time zone the visitor's device is in.

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date \| number` |  |
| `options` | `Intl.DateTimeFormatOptions` | Optional. |
| `locale` | `string` | Optional, default `'en-PK'`. |

Returns `string`.

```js
function formatDateTime(date, options = {}, locale = 'en-PK') {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Karachi',
    ...options,
  }).format(date);
}
```

Example:

```js
formatDateTime(new Date('2026-12-16T10:30:00Z')) // => '16 Dec 2026, 3:30 pm'
```

## formatUrduDate

Format a date in Urdu, for example on invoices or SMS receipts.

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date \| number` |  |
| `style` | `'full' \| 'long' \| 'medium' \| 'short'` | Optional, default `'long'`. |

Returns `string`.

```js
function formatUrduDate(date, style = 'long') {
  return new Intl.DateTimeFormat('ur-PK', { dateStyle: style, timeZone: 'Asia/Karachi' }).format(date);
}
```

Example:

```js
formatUrduDate(new Date('2026-12-16T10:30:00Z')) // => '16 دسمبر، 2026'
```

## timeAgo

"3 minutes ago", "in 2 days", "yesterday": relative time in any language with `Intl.RelativeTimeFormat`, picking the best unit for you.

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date \| number` |  |
| `locale` | `string` | Optional, default `'en'`. |
| `now` | `Date \| number` | Optional, default `Date.now()`. |

Returns `string`.

```js
function timeAgo(date, locale = 'en', now = Date.now()) {
  const seconds = Math.round((Number(date) - Number(now)) / 1000);
  const units = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1],
  ];
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size || unit === 'second') {
      return rtf.format(Math.round(seconds / size), unit);
    }
  }
}
```

Example:

```js
timeAgo(Date.now() - 3 * 60000) // '3 minutes ago'
timeAgo(new Date(2026, 0, 1), 'en', new Date(2026, 0, 2)) // => 'yesterday'
timeAgo(0, 'ur', 2 * 3600000) // => '2 گھنٹے پہلے'
```

## formatList

Join a list the way people write it: "a, b and c" or "a, b, or c", in any language.

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `string[]` |  |
| `type` | `'conjunction' \| 'disjunction'` | Optional, default `'conjunction'`. |
| `locale` | `string` | Optional, default `'en'`. |

Returns `string`.

```js
function formatList(items, type = 'conjunction', locale = 'en') {
  return new Intl.ListFormat(locale, { style: 'long', type }).format(items);
}
```

Example:

```js
formatList(['Karachi', 'Lahore', 'Quetta']) // => 'Karachi, Lahore, and Quetta'
formatList(['card', 'COD'], 'disjunction') // => 'card or COD'
```

## pluralize

Pick the right word for a count with `Intl.PluralRules`, then build "1 item" / "3 items".

| Parameter | Type | Notes |
| --- | --- | --- |
| `count` | `number` |  |
| `forms` | `{ one: string, other: string, [rule: string]: string }` |  |
| `locale` | `string` | Optional, default `'en'`. |

Returns `string`.

```js
function pluralize(count, forms, locale = 'en') {
  const rule = new Intl.PluralRules(locale).select(count);
  return `${count} ${forms[rule] ?? forms.other}`;
}
```

Example:

```js
pluralize(1, { one: 'item', other: 'items' }) // => '1 item'
pluralize(5, { one: 'item', other: 'items' }) // => '5 items'
```

## ordinal

English ordinal numbers: 1st, 2nd, 3rd, 11th, 22nd.

| Parameter | Type | Notes |
| --- | --- | --- |
| `n` | `number` |  |

Returns `string`.

```js
function ordinal(n) {
  const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
  return `${n}${suffix[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]}`;
}
```

Example:

```js
ordinal(1) // => '1st'
ordinal(12) // => '12th'
ordinal(23) // => '23rd'
```

## displayName

Country, language or currency names in any language with `Intl.DisplayNames`, for dropdowns without a big data file.

| Parameter | Type | Notes |
| --- | --- | --- |
| `code` | `string` | Region (`PK`), language (`ur`) or currency (`PKR`) code. |
| `type` | `'region' \| 'language' \| 'currency'` | Optional, default `'region'`. |
| `locale` | `string` | Optional, default `'en'`. |

Returns `string`.

```js
function displayName(code, type = 'region', locale = 'en') {
  return new Intl.DisplayNames([locale], { type }).of(code);
}
```

Example:

```js
displayName('PK') // => 'Pakistan'
displayName('PK', 'region', 'ur') // => 'پاکستان'
displayName('PKR', 'currency') // => 'Pakistani Rupee'
```

## naturalSort

Sort strings for humans: locale aware, case insensitive, and with numbers in natural order (file2 before file10).

| Parameter | Type | Notes |
| --- | --- | --- |
| `items` | `string[]` |  |
| `locale` | `string` | Optional, default `'en'`. |

Returns `string[]`.

```js
function naturalSort(items, locale = 'en') {
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  return items.toSorted(collator.compare);
}
```

Example:

```js
naturalSort(['file10', 'File2', 'file1']) // => ['file1', 'File2', 'file10']
```

## toUrduDigits

Write Western digits as Urdu (Eastern Arabic-Indic) digits: ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string \| number` |  |

Returns `string`.

```js
function toUrduDigits(value) {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
}
```

Example:

```js
toUrduDigits('0300-1234567') // => '۰۳۰۰-۱۲۳۴۵۶۷'
```

## toLatinDigits

Turn Urdu, Persian or Arabic digits back into 0-9, for example before validating a phone number typed on an Urdu keyboard.

| Parameter | Type | Notes |
| --- | --- | --- |
| `text` | `string` |  |

Returns `string`.

```js
function toLatinDigits(text) {
  return text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
```

Example:

```js
toLatinDigits('۰۳۰۰-۱۲۳۴۵۶۷') // => '0300-1234567'
toLatinDigits('٤٥٦') // => '456'
```
