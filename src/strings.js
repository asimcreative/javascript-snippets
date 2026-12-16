/**
 * Uppercase the first letter and leave the rest as it is.
 * @param {string} text
 * @returns {string}
 * @example
 * capitalize('karachi') // => 'Karachi'
 */
export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Title Case every word, keeping short joining words (and, of, the...) in
 * lowercase unless they come first.
 * @param {string} text
 * @returns {string}
 * @example
 * titleCase('the state bank of pakistan') // => 'The State Bank of Pakistan'
 */
export function titleCase(text) {
  const small = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to']);
  return text
    .toLowerCase()
    .split(/(\s+)/)
    .map((word, i) => (i > 0 && small.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('');
}

/**
 * Turn any text into a URL slug: lowercase, accents removed, words joined
 * with hyphens. Letters from other scripts (Urdu, Arabic, Chinese...) are
 * kept, so Urdu titles still get readable slugs.
 * @param {string} text
 * @returns {string}
 * @example
 * slugify('  Crème Brûlée & Chai, Lahore! ') // => 'creme-brulee-chai-lahore'
 * slugify('پاکستان زندہ باد') // => 'پاکستان-زندہ-باد'
 */
export function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/\p{M}+/gu, (m, offset, s) => (/[a-z]/i.test(s[offset - 1] ?? '') ? '' : m))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .normalize('NFC');
}

/**
 * Split text into lowercase words, understanding camelCase, snake_case,
 * kebab-case, acronyms and spaces. The case converters below use the same
 * rules.
 * @param {string} text
 * @returns {string[]}
 * @example
 * words('parseHTTPResponse_fast-mode') // => ['parse', 'http', 'response', 'fast', 'mode']
 */
export function words(text) {
  return (
    text
      .replace(/([a-z\d])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  ).map((w) => w.toLowerCase());
}

/**
 * Convert text to camelCase.
 * @param {string} text
 * @returns {string}
 * @example
 * camelCase('order_total amount') // => 'orderTotalAmount'
 */
export function camelCase(text) {
  const parts = text
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  return parts
    .map((w) => w.toLowerCase())
    .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join('');
}

/**
 * Convert text to kebab-case.
 * @param {string} text
 * @returns {string}
 * @example
 * kebabCase('orderTotal Amount') // => 'order-total-amount'
 */
export function kebabCase(text) {
  const parts = text
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  return parts.map((w) => w.toLowerCase()).join('-');
}

/**
 * Convert text to snake_case.
 * @param {string} text
 * @returns {string}
 * @example
 * snakeCase('orderTotal-Amount') // => 'order_total_amount'
 */
export function snakeCase(text) {
  const parts = text
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  return parts.map((w) => w.toLowerCase()).join('_');
}

/**
 * Shorten text to a maximum number of characters and add an ellipsis. It
 * counts graphemes with `Intl.Segmenter`, so emoji and accented letters are
 * never cut in half.
 * @param {string} text
 * @param {number} max Maximum length, ellipsis included.
 * @param {string} [ellipsis='…']
 * @returns {string}
 * @example
 * truncate('Free delivery across Pakistan', 13) // => 'Free deliver…'
 * truncate('Hi 👋🏽 there', 5) // => 'Hi 👋🏽…'
 */
export function truncate(text, max, ellipsis = '…') {
  const graphemes = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);
  if (graphemes.length <= max) return text;
  const room = Math.max(max - [...ellipsis].length, 0);
  return graphemes.slice(0, room).join('').trimEnd() + ellipsis;
}

/**
 * Count words in any language with `Intl.Segmenter`. Works for Urdu and
 * other scripts where a simple split on spaces is not enough.
 * @param {string} text
 * @param {string} [locale='en']
 * @returns {number}
 * @example
 * countWords("It's a COD order, isn't it?") // => 6
 * countWords('میرا نام علی ہے', 'ur') // => 4
 */
export function countWords(text, locale = 'en') {
  let count = 0;
  for (const part of new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)) {
    if (part.isWordLike) count++;
  }
  return count;
}

/**
 * Escape the five HTML special characters so user text is safe to put
 * inside HTML or an attribute.
 * @param {string} text
 * @returns {string}
 * @example
 * escapeHtml('<b title="x">Tom & Jerry\'s</b>')
 * // => '&lt;b title=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/b&gt;'
 */
export function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}

/**
 * Fill `{placeholders}` in a template from an object. Unknown names are
 * left untouched so mistakes are easy to see.
 * @param {string} template
 * @param {Record<string, unknown>} values
 * @returns {string}
 * @example
 * interpolate('Hi {name}, your order #{id} is on its way', { name: 'Sara', id: 42 })
 * // => 'Hi Sara, your order #42 is on its way'
 */
export function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (Object.hasOwn(values, key) ? String(values[key]) : match));
}

/**
 * Hide all but the last few characters, for card numbers, phone numbers or
 * CNICs on receipts. Separators such as spaces and dashes are kept.
 * @param {string} text
 * @param {number} [visible=4]
 * @param {string} [maskChar='•']
 * @returns {string}
 * @example
 * maskString('0300-1234567', 3) // => '••••-••••567'
 */
export function maskString(text, visible = 4, maskChar = '•') {
  let remaining = text.replace(/[^\p{L}\p{N}]/gu, '').length - visible;
  return text.replace(/[\p{L}\p{N}]/gu, (ch) => (remaining-- > 0 ? maskChar : ch));
}

/**
 * Check whether text is mostly right-to-left (Urdu, Arabic, Persian, Hebrew,
 * Sindhi, Pashto), so you can set `dir="rtl"` on user content.
 * @param {string} text
 * @returns {boolean}
 * @example
 * isRtl('آپ کا آرڈر') // => true
 * isRtl('Order 42 آرڈر') // => false
 */
export function isRtl(text) {
  const rtl = (text.match(/[֐-ࣿיִ-﷿ﹰ-﻿]/g) ?? []).length;
  const ltr = (text.match(/[A-Za-zÀ-ɏЀ-ӿ]/g) ?? []).length;
  return rtl > ltr;
}

/**
 * Get initials from a name for avatars.
 * @param {string} name
 * @param {number} [max=2]
 * @returns {string}
 * @example
 * initials('Muhammad Asim Saleem') // => 'MA'
 * initials('ayesha') // => 'A'
 */
export function initials(name, max = 2) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => [...part][0].toUpperCase())
    .join('');
}
