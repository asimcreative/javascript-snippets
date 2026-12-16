# Validation snippets

Email, URL and password checks plus Pakistani CNIC, mobile, IBAN and postal code validation. Every snippet is plain modern JavaScript with no dependencies, ready to copy, and covered by tests in [`tests/validation.test.js`](../tests/validation.test.js).

Source: [`src/validation.js`](../src/validation.js) · [All categories](../README.md#snippet-index) · [Live search](https://asimcreative.github.io/javascript-snippets/#validation)

| Snippet | What it does |
| --- | --- |
| [`isEmail`](#isemail) | A practical email check: one `@`, a dot in the domain, no spaces, sane lengths. |
| [`isHttpUrl`](#ishttpurl) | Check for an `http:` or `https:` URL with a host. |
| [`passwordStrength`](#passwordstrength) | Score a password from 0 to 4 and list what is missing, for a strength meter next to the password field. |
| [`isCNIC`](#iscnic) | Validate a Pakistani CNIC (NADRA computerized national identity card) number: 13 digits, with or without dashes (`42101-1234567-1`). |
| [`formatCNIC`](#formatcnic) | Format 13 CNIC digits as `XXXXX-XXXXXXX-X`, for example while the user types. |
| [`isPakistaniMobile`](#ispakistanimobile) | Validate a Pakistani mobile number in any common form: `03001234567`, `0300-1234567`, `+92 300 1234567`, `923001234567`, `00923001234567`. |
| [`toE164PK`](#toe164pk) | Convert a Pakistani mobile number to E.164 (`+923001234567`) for SMS and WhatsApp APIs. |
| [`isPakistanIBAN`](#ispakistaniban) | Validate a Pakistani IBAN (`PK36SCBL0000001123456702`): 24 characters, a 4-letter bank code and a correct ISO 7064 mod-97 check. |
| [`isLuhnValid`](#isluhnvalid) | Luhn checksum for card numbers (and other IDs that use it). |
| [`isPakistanPostalCode`](#ispakistanpostalcode) | Check for a 5-digit Pakistani postal code (Karachi 74000, Lahore 54000, Islamabad 44000). |
| [`isHexColor`](#ishexcolor) | Check for a CSS hex colour: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. |
| [`isJSON`](#isjson) | Check whether a string is valid JSON. |
| [`validate`](#validate) | Run a set of rules over form data and collect error messages per field. |

## isEmail

A practical email check: one `@`, a dot in the domain, no spaces, sane lengths. Good for forms; send a confirmation email to be sure.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isEmail(value) {
  if (typeof value !== 'string' || value.length > 254) return false;
  const match = /^([^\s@]+)@([^\s@]+\.[^\s@.]{2,})$/.exec(value);
  if (!match) return false;
  const [, local, domain] = match;
  return local.length <= 64 && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') && !domain.includes('..');
}
```

Example:

```js
isEmail('ali@example.com') // => true
isEmail('ali@example') // => false
```

## isHttpUrl

Check for an `http:` or `https:` URL with a host. Uses the URL parser, so it matches what browsers accept.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `protocols` | `string[]` | ] Optional, default `['http:', 'https:'`. |

Returns `boolean`.

```js
function isHttpUrl(value, protocols = ['http:', 'https:']) {
  try {
    const url = new URL(value);
    return protocols.includes(url.protocol) && url.hostname !== '';
  } catch {
    return false;
  }
}
```

Example:

```js
isHttpUrl('https://www.asimsaleem.dev') // => true
isHttpUrl('javascript:alert(1)') // => false
```

## passwordStrength

Score a password from 0 to 4 and list what is missing, for a strength meter next to the password field.

| Parameter | Type | Notes |
| --- | --- | --- |
| `password` | `string` |  |

Returns `{ score: 0 | 1 | 2 | 3 | 4, missing: string[] `.

```js
function passwordStrength(password) {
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
```

Example:

```js
passwordStrength('karachi') // => { score: 0, missing: ['length', 'uppercase', 'number', 'symbol'] }
passwordStrength('Karachi#2026!') // => { score: 4, missing: [] }
```

## isCNIC

Validate a Pakistani CNIC (NADRA computerized national identity card) number: 13 digits, with or without dashes (`42101-1234567-1`). The first digit is the province code (1 to 7).

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isCNIC(value) {
  return /^[1-7]\d{4}(-?)\d{7}\1\d$/.test(String(value).trim());
}
```

Example:

```js
isCNIC('42101-1234567-1') // => true
isCNIC('4210112345671') // => true
isCNIC('42101-123456-1') // => false
```

## formatCNIC

Format 13 CNIC digits as `XXXXX-XXXXXXX-X`, for example while the user types. Extra characters are dropped.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `string`.

```js
function formatCNIC(value) {
  const digits = String(value).replace(/\D/g, '').slice(0, 13);
  return [digits.slice(0, 5), digits.slice(5, 12), digits.slice(12)].filter(Boolean).join('-');
}
```

Example:

```js
formatCNIC('4210112345671') // => '42101-1234567-1'
formatCNIC('42101123') // => '42101-123'
```

## isPakistaniMobile

Validate a Pakistani mobile number in any common form: `03001234567`, `0300-1234567`, `+92 300 1234567`, `923001234567`, `00923001234567`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isPakistaniMobile(value) {
  const compact = String(value).replace(/[\s\-().]/g, '');
  return /^(?:\+92|0092|92|0)3\d{9}$/.test(compact);
}
```

Example:

```js
isPakistaniMobile('0300-1234567') // => true
isPakistaniMobile('+92 345 1234567') // => true
isPakistaniMobile('021-34567890') // => false
```

## toE164PK

Convert a Pakistani mobile number to E.164 (`+923001234567`) for SMS and WhatsApp APIs. Returns `null` when it is not a valid mobile number.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `string | null`.

```js
function toE164PK(value) {
  const compact = String(value).replace(/[\s\-().]/g, '');
  const match = /^(?:\+92|0092|92|0)(3\d{9})$/.exec(compact);
  return match ? `+92${match[1]}` : null;
}
```

Example:

```js
toE164PK('0300-1234567') // => '+923001234567'
toE164PK('12345') // => null
```

## isPakistanIBAN

Validate a Pakistani IBAN (`PK36SCBL0000001123456702`): 24 characters, a 4-letter bank code and a correct ISO 7064 mod-97 check. Spaces are allowed.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isPakistanIBAN(value) {
  const iban = String(value).replace(/\s+/g, '').toUpperCase();
  if (!/^PK\d{2}[A-Z]{4}\d{16}$/.test(iban)) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of numeric) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}
```

Example:

```js
isPakistanIBAN('PK36 SCBL 0000 0011 2345 6702') // => true
isPakistanIBAN('PK37SCBL0000001123456702') // => false
```

## isLuhnValid

Luhn checksum for card numbers (and other IDs that use it). Spaces and dashes are ignored.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isLuhnValid(value) {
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
```

Example:

```js
isLuhnValid('4111 1111 1111 1111') // => true
isLuhnValid('4111 1111 1111 1112') // => false
```

## isPakistanPostalCode

Check for a 5-digit Pakistani postal code (Karachi 74000, Lahore 54000, Islamabad 44000).

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isPakistanPostalCode(value) {
  return /^[1-9]\d{4}$/.test(String(value).trim());
}
```

Example:

```js
isPakistanPostalCode('74200') // => true
isPakistanPostalCode('7420') // => false
```

## isHexColor

Check for a CSS hex colour: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isHexColor(value) {
  return /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value);
}
```

Example:

```js
isHexColor('#01411C') // => true
isHexColor('#12345') // => false
```

## isJSON

Check whether a string is valid JSON.

| Parameter | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |

Returns `boolean`.

```js
function isJSON(value) {
  if (typeof value !== 'string') return false;
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}
```

Example:

```js
isJSON('{"ok":true}') // => true
isJSON("{'ok':true}") // => false
```

## validate

Run a set of rules over form data and collect error messages per field. Each rule returns `true` when the value is fine or an error message.

| Parameter | Type | Notes |
| --- | --- | --- |
| `data` | `Record<string, unknown>` |  |
| `rules` | `Record<string, ((value: any, data: Record<string, unknown>) => true \| string)[]>` |  |

Returns `{ valid: boolean, errors: Record<string, string[]> `.

```js
function validate(data, rules) {
  const errors = {};
  for (const [field, fieldRules] of Object.entries(rules)) {
    for (const rule of fieldRules) {
      const result = rule(data[field], data);
      if (result !== true) (errors[field] ??= []).push(String(result));
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
```

Example:

```js
const required = (v) => (v ? true : 'This field is required');
validate({ name: '' }, { name: [required] }) // => { valid: false, errors: { name: ['This field is required'] } }
```
