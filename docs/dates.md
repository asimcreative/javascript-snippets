# Dates snippets

Add days and months, compare days, ISO weeks, ages and durations with the built-in Date. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/dates.test.js`](../tests/dates.test.js).

Source: [`src/dates.js`](../src/dates.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#dates)

| Snippet | What it does |
| --- | --- |
| [`addDays`](#adddays) | Add (or subtract) days to a date and return a new `Date`. |
| [`addMonths`](#addmonths) | Add months and clamp to the last day when the target month is shorter, so 31 January plus one month is 28 (or 29) February, not 3 March. |
| [`diffInDays`](#diffindays) | Whole calendar days from `a` to `b` (negative when `b` is earlier). |
| [`startOfDay`](#startofday) | A new date set to midnight (local time) of the same day. |
| [`isSameDay`](#issameday) | Check whether two dates fall on the same calendar day. |
| [`daysInMonth`](#daysinmonth) | Number of days in a month. |
| [`toISODate`](#toisodate) | Format a date as `YYYY-MM-DD` in local time. |
| [`isoWeek`](#isoweek) | ISO 8601 week number (weeks start on Monday, week 1 holds the first Thursday of the year). |
| [`ageOn`](#ageon) | Age in full years on a given day (today by default). |
| [`formatDuration`](#formatduration) | Turn milliseconds into a short duration like `1h 5m 3s`. |
| [`isValidDate`](#isvaliddate) | Check for a real date, rejecting `Invalid Date` and impossible strings such as `2026-02-30`. |

## addDays

Add (or subtract) days to a date and return a new `Date`. Uses calendar days, so it stays correct across daylight saving changes.

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date` |  |
| `days` | `number` |  |

Returns `Date`.

```js
function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}
```

Example:

```js
toISODate(addDays(new Date(2026, 11, 30), 3)) // => '2027-01-02'
```

## addMonths

Add months and clamp to the last day when the target month is shorter, so 31 January plus one month is 28 (or 29) February, not 3 March.

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date` |  |
| `months` | `number` |  |

Returns `Date`.

```js
function addMonths(date, months) {
  const copy = new Date(date);
  const day = copy.getDate();
  copy.setDate(1);
  copy.setMonth(copy.getMonth() + months);
  const lastDay = new Date(copy.getFullYear(), copy.getMonth() + 1, 0).getDate();
  copy.setDate(Math.min(day, lastDay));
  return copy;
}
```

Example:

```js
toISODate(addMonths(new Date(2026, 0, 31), 1)) // => '2026-02-28'
```

## diffInDays

Whole calendar days from `a` to `b` (negative when `b` is earlier). Times of day are ignored.

| Parameter | Type | Notes |
| --- | --- | --- |
| `a` | `Date` |  |
| `b` | `Date` |  |

Returns `number`.

```js
function diffInDays(a, b) {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}
```

Example:

```js
diffInDays(new Date(2026, 11, 16, 23), new Date(2026, 11, 25, 1)) // => 9
```

## startOfDay

A new date set to midnight (local time) of the same day.

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date` |  |

Returns `Date`.

```js
function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}
```

Example:

```js
startOfDay(new Date(2026, 11, 16, 15, 30)).getHours() // => 0
```

## isSameDay

Check whether two dates fall on the same calendar day.

| Parameter | Type | Notes |
| --- | --- | --- |
| `a` | `Date` |  |
| `b` | `Date` |  |

Returns `boolean`.

```js
function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
```

Example:

```js
isSameDay(new Date(2026, 11, 16, 1), new Date(2026, 11, 16, 23)) // => true
```

## daysInMonth

Number of days in a month. `month` is 1 to 12 here, as people write it.

| Parameter | Type | Notes |
| --- | --- | --- |
| `year` | `number` |  |
| `month` | `number` | 1 = January, 12 = December. |

Returns `number`.

```js
function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}
```

Example:

```js
daysInMonth(2028, 2) // => 29
daysInMonth(2026, 4) // => 30
```

## toISODate

Format a date as `YYYY-MM-DD` in local time. Unlike `toISOString().slice(0, 10)` it never shifts the day for users east or west of UTC (Pakistan is UTC+5).

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date` |  |

Returns `string`.

```js
function toISODate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
```

Example:

```js
toISODate(new Date(2026, 11, 16, 2, 0)) // => '2026-12-16'
```

## isoWeek

ISO 8601 week number (weeks start on Monday, week 1 holds the first Thursday of the year).

| Parameter | Type | Notes |
| --- | --- | --- |
| `date` | `Date` |  |

Returns `number`.

```js
function isoWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}
```

Example:

```js
isoWeek(new Date(2026, 11, 16)) // => 51
isoWeek(new Date(2027, 0, 1)) // => 53
```

## ageOn

Age in full years on a given day (today by default).

| Parameter | Type | Notes |
| --- | --- | --- |
| `birthDate` | `Date` |  |
| `on` | `Date` | Optional, default `new Date()`. |

Returns `number`.

```js
function ageOn(birthDate, on = new Date()) {
  let age = on.getFullYear() - birthDate.getFullYear();
  const beforeBirthday =
    on.getMonth() < birthDate.getMonth() ||
    (on.getMonth() === birthDate.getMonth() && on.getDate() < birthDate.getDate());
  if (beforeBirthday) age--;
  return age;
}
```

Example:

```js
ageOn(new Date(2000, 11, 17), new Date(2026, 11, 16)) // => 25
```

## formatDuration

Turn milliseconds into a short duration like `1h 5m 3s`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `ms` | `number` |  |

Returns `string`.

```js
function formatDuration(ms) {
  const units = [['d', 86400000], ['h', 3600000], ['m', 60000], ['s', 1000]];
  let rest = Math.abs(ms);
  const parts = [];
  for (const [label, size] of units) {
    const amount = Math.floor(rest / size);
    rest -= amount * size;
    if (amount) parts.push(`${amount}${label}`);
  }
  return (ms < 0 ? '-' : '') + (parts.join(' ') || '0s');
}
```

Example:

```js
formatDuration(3903000) // => '1h 5m 3s'
formatDuration(90061000) // => '1d 1h 1m 1s'
formatDuration(450) // => '0s'
```

## isValidDate

Check for a real date, rejecting `Invalid Date` and impossible strings such as `2026-02-30`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `Date \| string` | A `Date` or a `YYYY-MM-DD` string. |

Returns `boolean`.

```js
function isValidDate(value) {
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
```

Example:

```js
isValidDate('2026-02-28') // => true
isValidDate('2026-02-30') // => false
```
