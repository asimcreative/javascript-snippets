/**
 * Format an amount in Pakistani rupees. Shows paisa only when there are
 * any. Pass `'ur-PK'` for Urdu text around the amount.
 * @param {number} amount
 * @param {string} [locale='en-PK']
 * @returns {string}
 * @example
 * formatPKR(1500) // => 'Rs 1,500'
 * formatPKR(1500.5) // => 'Rs 1,500.50'
 */
export function formatPKR(amount, locale = 'en-PK') {
  const hasPaisa = !Number.isInteger(Math.round(amount * 100) / 100);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: hasPaisa ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format money in any currency and locale with `Intl.NumberFormat`.
 * @param {number} amount
 * @param {string} currency ISO 4217 code such as `USD`, `AED`, `SAR`, `GBP`.
 * @param {string} [locale='en']
 * @returns {string}
 * @example
 * formatCurrency(49.99, 'USD') // => '$49.99'
 * formatCurrency(250, 'AED', 'en-AE') // => 'AED 250.00'
 */
export function formatCurrency(amount, currency, locale = 'en') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

/**
 * Format a date and time for Pakistan by default (`Asia/Karachi`, UTC+5),
 * whatever time zone the visitor's device is in.
 * @param {Date | number} date
 * @param {Intl.DateTimeFormatOptions} [options]
 * @param {string} [locale='en-PK']
 * @returns {string}
 * @example
 * formatDateTime(new Date('2026-12-16T10:30:00Z')) // => '16 Dec 2026, 3:30 pm'
 */
export function formatDateTime(date, options = {}, locale = 'en-PK') {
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

/**
 * Format a date in Urdu, for example on invoices or SMS receipts.
 * @param {Date | number} date
 * @param {'full' | 'long' | 'medium' | 'short'} [style='long']
 * @returns {string}
 * @example
 * formatUrduDate(new Date('2026-12-16T10:30:00Z')) // => '16 دسمبر، 2026'
 */
export function formatUrduDate(date, style = 'long') {
  return new Intl.DateTimeFormat('ur-PK', { dateStyle: style, timeZone: 'Asia/Karachi' }).format(date);
}

/**
 * "3 minutes ago", "in 2 days", "yesterday": relative time in any language
 * with `Intl.RelativeTimeFormat`, picking the best unit for you.
 * @param {Date | number} date
 * @param {string} [locale='en']
 * @param {Date | number} [now=Date.now()]
 * @returns {string}
 * @example
 * timeAgo(Date.now() - 3 * 60000) // '3 minutes ago'
 * timeAgo(new Date(2026, 0, 1), 'en', new Date(2026, 0, 2)) // => 'yesterday'
 * timeAgo(0, 'ur', 2 * 3600000) // => '2 گھنٹے پہلے'
 */
export function timeAgo(date, locale = 'en', now = Date.now()) {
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

/**
 * Join a list the way people write it: "a, b and c" or "a, b, or c", in
 * any language.
 * @param {string[]} items
 * @param {'conjunction' | 'disjunction'} [type='conjunction']
 * @param {string} [locale='en']
 * @returns {string}
 * @example
 * formatList(['Karachi', 'Lahore', 'Quetta']) // => 'Karachi, Lahore, and Quetta'
 * formatList(['card', 'COD'], 'disjunction') // => 'card or COD'
 */
export function formatList(items, type = 'conjunction', locale = 'en') {
  return new Intl.ListFormat(locale, { style: 'long', type }).format(items);
}

/**
 * Pick the right word for a count with `Intl.PluralRules`, then build
 * "1 item" / "3 items".
 * @param {number} count
 * @param {{ one: string, other: string, [rule: string]: string }} forms
 * @param {string} [locale='en']
 * @returns {string}
 * @example
 * pluralize(1, { one: 'item', other: 'items' }) // => '1 item'
 * pluralize(5, { one: 'item', other: 'items' }) // => '5 items'
 */
export function pluralize(count, forms, locale = 'en') {
  const rule = new Intl.PluralRules(locale).select(count);
  return `${count} ${forms[rule] ?? forms.other}`;
}

/**
 * English ordinal numbers: 1st, 2nd, 3rd, 11th, 22nd.
 * @param {number} n
 * @returns {string}
 * @example
 * ordinal(1) // => '1st'
 * ordinal(12) // => '12th'
 * ordinal(23) // => '23rd'
 */
export function ordinal(n) {
  const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
  return `${n}${suffix[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]}`;
}

/**
 * Country, language or currency names in any language with
 * `Intl.DisplayNames`, for dropdowns without a big data file.
 * @param {string} code Region (`PK`), language (`ur`) or currency (`PKR`) code.
 * @param {'region' | 'language' | 'currency'} [type='region']
 * @param {string} [locale='en']
 * @returns {string}
 * @example
 * displayName('PK') // => 'Pakistan'
 * displayName('PK', 'region', 'ur') // => 'پاکستان'
 * displayName('PKR', 'currency') // => 'Pakistani Rupee'
 */
export function displayName(code, type = 'region', locale = 'en') {
  return new Intl.DisplayNames([locale], { type }).of(code);
}

/**
 * Sort strings for humans: locale aware, case insensitive, and with
 * numbers in natural order (file2 before file10).
 * @param {string[]} items
 * @param {string} [locale='en']
 * @returns {string[]}
 * @example
 * naturalSort(['file10', 'File2', 'file1']) // => ['file1', 'File2', 'file10']
 */
export function naturalSort(items, locale = 'en') {
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  return items.toSorted(collator.compare);
}

/**
 * Write Western digits as Urdu (Eastern Arabic-Indic) digits: ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹.
 * @param {string | number} value
 * @returns {string}
 * @example
 * toUrduDigits('0300-1234567') // => '۰۳۰۰-۱۲۳۴۵۶۷'
 */
export function toUrduDigits(value) {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
}

/**
 * Turn Urdu, Persian or Arabic digits back into 0-9, for example before
 * validating a phone number typed on an Urdu keyboard.
 * @param {string} text
 * @returns {string}
 * @example
 * toLatinDigits('۰۳۰۰-۱۲۳۴۵۶۷') // => '0300-1234567'
 * toLatinDigits('٤٥٦') // => '456'
 */
export function toLatinDigits(text) {
  return text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
