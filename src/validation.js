/**
 * A practical email check: one `@`, a dot in the domain, no spaces, sane
 * lengths. Good for forms; send a confirmation email to be sure.
 * @param {string} value
 * @returns {boolean}
 * @example
 * isEmail('ali@example.com') // => true
 * isEmail('ali@example') // => false
 */
export function isEmail(value) {
  if (typeof value !== 'string' || value.length > 254) return false;
  const match = /^([^\s@]+)@([^\s@]+\.[^\s@.]{2,})$/.exec(value);
  if (!match) return false;
  const [, local, domain] = match;
  return local.length <= 64 && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') && !domain.includes('..');
}

/**
 * Check for an `http:` or `https:` URL with a host. Uses the URL parser, so
 * it matches what browsers accept.
 * @param {string} value
 * @param {string[]} [protocols=['http:', 'https:']]
 * @returns {boolean}
 * @example
 * isHttpUrl('https://www.asimsaleem.dev') // => true
 * isHttpUrl('javascript:alert(1)') // => false
 */
export function isHttpUrl(value, protocols = ['http:', 'https:']) {
  try {
    const url = new URL(value);
    return protocols.includes(url.protocol) && url.hostname !== '';
  } catch {
    return false;
  }
}

/**
 * Score a password from 0 to 4 and list what is missing, for a strength
 * meter next to the password field.
 * @param {string} password
 * @returns {{ score: 0 | 1 | 2 | 3 | 4, missing: string[] }}
 * @example
 * passwordStrength('karachi') // => { score: 0, missing: ['length', 'uppercase', 'number', 'symbol'] }
 * passwordStrength('Karachi#2026!') // => { score: 4, missing: [] }
 */
export function passwordStrength(password) {
  const checks = {
    length: password.length >= 10,
    uppercase: /\p{Lu}/u.test(password) && /\p{Ll}/u.test(password),
    number: /\d/.test(password),
    symbol: /[^\p{L}\d\s]/u.test(password),
  };
  const missing = Object.keys(checks).filter((key) => !checks[key]);
  let score = 4 - missing.length;
  if (password.length < 8 || /^(.)\1+$/.test(password)) score = 0;
  return { score: Math.max(score, 0), missing };
}

/**
 * Validate a Pakistani CNIC (NADRA computerized national identity card)
 * number: 13 digits, with or without dashes (`42101-1234567-1`). The first
 * digit is the province code (1 to 7).
 * @param {string} value
 * @returns {boolean}
 * @example
 * isCNIC('42101-1234567-1') // => true
 * isCNIC('4210112345671') // => true
 * isCNIC('42101-123456-1') // => false
 */
export function isCNIC(value) {
  return /^[1-7]\d{4}(-?)\d{7}\1\d$/.test(String(value).trim());
}

/**
 * Format 13 CNIC digits as `XXXXX-XXXXXXX-X`, for example while the user
 * types. Extra characters are dropped.
 * @param {string} value
 * @returns {string}
 * @example
 * formatCNIC('4210112345671') // => '42101-1234567-1'
 * formatCNIC('42101123') // => '42101-123'
 */
export function formatCNIC(value) {
  const digits = String(value).replace(/\D/g, '').slice(0, 13);
  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join('-');
}

/**
 * Validate a Pakistani mobile number in any common form: `03001234567`,
 * `0300-1234567`, `+92 300 1234567`, `923001234567`, `00923001234567`.
 * @param {string} value
 * @returns {boolean}
 * @example
 * isPakistaniMobile('0300-1234567') // => true
 * isPakistaniMobile('+92 345 1234567') // => true
 * isPakistaniMobile('021-34567890') // => false
 */
export function isPakistaniMobile(value) {
  const compact = String(value).replace(/[\s\-().]/g, '');
  return /^(?:\+92|0092|92|0)3\d{9}$/.test(compact);
}

/**
 * Convert a Pakistani mobile number to E.164 (`+923001234567`) for SMS and
 * WhatsApp APIs. Returns `null` when it is not a valid mobile number.
 * @param {string} value
 * @returns {string | null}
 * @example
 * toE164PK('0300-1234567') // => '+923001234567'
 * toE164PK('12345') // => null
 */
export function toE164PK(value) {
  const compact = String(value).replace(/[\s\-().]/g, '');
  const match = /^(?:\+92|0092|92|0)(3\d{9})$/.exec(compact);
  return match ? `+92${match[1]}` : null;
}

/**
 * Validate a Pakistani IBAN (`PK36SCBL0000001123456702`): 24 characters,
 * a 4-letter bank code and a correct ISO 7064 mod-97 check. Spaces are
 * allowed.
 * @param {string} value
 * @returns {boolean}
 * @example
 * isPakistanIBAN('PK36 SCBL 0000 0011 2345 6702') // => true
 * isPakistanIBAN('PK37SCBL0000001123456702') // => false
 */
export function isPakistanIBAN(value) {
  const iban = String(value).replace(/\s+/g, '').toUpperCase();
  if (!/^PK\d{2}[A-Z]{4}\d{16}$/.test(iban)) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of numeric) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}

/**
 * Luhn checksum for card numbers (and other IDs that use it). Spaces and
 * dashes are ignored.
 * @param {string} value
 * @returns {boolean}
 * @example
 * isLuhnValid('4111 1111 1111 1111') // => true
 * isLuhnValid('4111 1111 1111 1112') // => false
 */
export function isLuhnValid(value) {
  const digits = String(value).replace(/[\s-]/g, '');
  if (!/^\d{2,19}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/**
 * Check for a 5-digit Pakistani postal code (Karachi 74000, Lahore 54000,
 * Islamabad 44000).
 * @param {string} value
 * @returns {boolean}
 * @example
 * isPakistanPostalCode('74200') // => true
 * isPakistanPostalCode('7420') // => false
 */
export function isPakistanPostalCode(value) {
  return /^[1-9]\d{4}$/.test(String(value).trim());
}

/**
 * Check for a CSS hex colour: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.
 * @param {string} value
 * @returns {boolean}
 * @example
 * isHexColor('#01411C') // => true
 * isHexColor('#12345') // => false
 */
export function isHexColor(value) {
  return /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value);
}

/**
 * Check whether a string is valid JSON.
 * @param {string} value
 * @returns {boolean}
 * @example
 * isJSON('{"ok":true}') // => true
 * isJSON("{'ok':true}") // => false
 */
export function isJSON(value) {
  if (typeof value !== 'string') return false;
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Run a set of rules over form data and collect error messages per field.
 * Each rule returns `true` when the value is fine or an error message.
 * @param {Record<string, unknown>} data
 * @param {Record<string, ((value: any, data: Record<string, unknown>) => true | string)[]>} rules
 * @returns {{ valid: boolean, errors: Record<string, string[]> }}
 * @example
 * const required = (v) => (v ? true : 'This field is required');
 * validate({ name: '' }, { name: [required] }) // => { valid: false, errors: { name: ['This field is required'] } }
 */
export function validate(data, rules) {
  const errors = {};
  for (const [field, fieldRules] of Object.entries(rules)) {
    for (const rule of fieldRules) {
      const result = rule(data[field], data);
      if (result !== true) (errors[field] ??= []).push(String(result));
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
