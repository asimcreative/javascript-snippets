/**
 * Keep a number between a minimum and a maximum.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 * @example
 * clamp(15, 0, 10) // => 10
 * clamp(-3, 0, 10) // => 0
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Round to a number of decimal places without the usual floating point
 * surprises (`1.005` rounds to `1.01`, not `1`). Works for very small and
 * very large numbers too, which JavaScript writes as `1e-7` or `1e+21`.
 * @param {number} value
 * @param {number} [decimals=0]
 * @returns {number}
 * @example
 * roundTo(1.005, 2) // => 1.01
 * roundTo(1234.5678, -2) // => 1200
 * roundTo(0.000000123, 8) // => 0.00000012
 */
export function roundTo(value, decimals = 0) {
  const sign = Math.sign(value) || 1;
  // Move the decimal point by editing the exponent, so no multiplication
  // error creeps in. String(n) may already use exponent notation.
  const shift = (n, places) => {
    const [mantissa, exponent = '0'] = String(n).split('e');
    return Number(`${mantissa}e${Number(exponent) + places}`);
  };
  return sign * shift(Math.round(shift(Math.abs(value), decimals)), -decimals);
}

/**
 * A random whole number between `min` and `max`, both included.
 * @param {number} min
 * @param {number} max
 * @param {() => number} [random=Math.random]
 * @returns {number}
 * @example
 * randomInt(1, 6) // 4 (random dice roll)
 */
export function randomInt(min, max, random = Math.random) {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return Math.floor(random() * (hi - lo + 1)) + lo;
}

/**
 * Average of a list of numbers. Returns `NaN` for an empty list.
 * @param {number[]} values
 * @returns {number}
 * @example
 * average([4, 8, 6]) // => 6
 */
export function average(values) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN;
}

/**
 * Median (middle value) of a list of numbers. The input is not changed.
 * @param {number[]} values
 * @returns {number}
 * @example
 * median([7, 1, 3]) // => 3
 * median([1, 2, 3, 10]) // => 2.5
 */
export function median(values) {
  if (!values.length) return NaN;
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Format a number in lakh and crore grouping (12,34,56,789), the way
 * prices and salaries are written in Pakistan and India.
 * @param {number} value
 * @param {number} [decimals=0] Maximum decimal places.
 * @returns {string}
 * @example
 * formatLakh(12345678) // => '1,23,45,678'
 * formatLakh(1500.756, 2) // => '1,500.76'
 */
export function formatLakh(value, decimals = 0) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: decimals }).format(value);
}

/**
 * Say a large amount in words with lakh and crore, as used in Pakistani
 * property, car and salary listings.
 * @param {number} value
 * @param {number} [decimals=2]
 * @returns {string}
 * @example
 * toLakhCrore(4500000) // => '45 lakh'
 * toLakhCrore(12500000) // => '1.25 crore'
 * toLakhCrore(95000) // => '95,000'
 */
export function toLakhCrore(value, decimals = 2) {
  const fmt = (n) => new Intl.NumberFormat('en', { maximumFractionDigits: decimals }).format(n);
  const abs = Math.abs(value);
  if (abs >= 1e7) return `${fmt(value / 1e7)} crore`;
  if (abs >= 1e5) return `${fmt(value / 1e5)} lakh`;
  return fmt(value);
}

/**
 * Short, human friendly numbers like 1.2K, 3.4M, using the browser's
 * locale rules. Try `'ur'` for lakh and crore in Urdu.
 * @param {number} value
 * @param {string} [locale='en']
 * @returns {string}
 * @example
 * formatCompact(1250) // => '1.3K'
 * formatCompact(2500000) // => '2.5M'
 */
export function formatCompact(value, locale = 'en') {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

/**
 * Turn a number written for a locale back into a JavaScript number. It reads
 * the group and decimal separators from `Intl`, so `1.234,5` works for
 * German and `1,23,456.5` for Pakistan.
 * @param {string} text
 * @param {string} [locale='en']
 * @returns {number}
 * @example
 * parseLocaleNumber('1,23,456.50') // => 123456.5
 * parseLocaleNumber('1.234,5', 'de-DE') // => 1234.5
 */
export function parseLocaleNumber(text, locale = 'en') {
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

/**
 * Percentage of a part out of a total, rounded. Returns 0 when the total is 0.
 * @param {number} part
 * @param {number} total
 * @param {number} [decimals=0]
 * @returns {number}
 * @example
 * percentOf(37, 120) // => 31
 * percentOf(1, 3, 1) // => 33.3
 */
export function percentOf(part, total, decimals = 0) {
  if (!total) return 0;
  const factor = 10 ** decimals;
  return Math.round((part / total) * 100 * factor) / factor;
}
