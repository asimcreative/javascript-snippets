import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isEmail, isHttpUrl, passwordStrength, isCNIC, formatCNIC, isPakistaniMobile,
  toE164PK, isPakistanIBAN, isLuhnValid, isPakistanPostalCode, isHexColor, isJSON, validate,
} from '../src/validation.js';

test('isEmail', () => {
  for (const ok of ['ali@example.com', 'first.last+tag@sub.example.pk', 'a@b.co']) assert.equal(isEmail(ok), true, ok);
  for (const bad of ['ali@example', 'ali example@x.com', '@example.com', 'a@@b.com', '.a@b.com', 'a..b@c.com', 'a@b..com', 'a@b.c', `${'a'.repeat(65)}@b.com`, 42]) {
    assert.equal(isEmail(bad), false, String(bad));
  }
});

test('isHttpUrl', () => {
  assert.equal(isHttpUrl('https://www.asimsaleem.dev'), true);
  assert.equal(isHttpUrl('http://localhost:8000/a'), true);
  assert.equal(isHttpUrl('javascript:alert(1)'), false);
  assert.equal(isHttpUrl('ftp://example.com'), false);
  assert.equal(isHttpUrl('ftp://example.com', ['ftp:']), true);
  assert.equal(isHttpUrl('example.com'), false);
});

test('passwordStrength scores and lists what is missing', () => {
  assert.deepEqual(passwordStrength('karachi'), { score: 0, missing: ['length', 'uppercase', 'number', 'symbol'] });
  assert.deepEqual(passwordStrength('Karachi#2026!'), { score: 4, missing: [] });
  assert.deepEqual(passwordStrength('karachi2026'), { score: 2, missing: ['uppercase', 'symbol'] });
  assert.equal(passwordStrength('aaaaaaaaaaaa').score, 0);
});

test('isCNIC requires 13 digits and consistent dashes', () => {
  assert.equal(isCNIC('42101-1234567-1'), true);
  assert.equal(isCNIC('4210112345671'), true);
  assert.equal(isCNIC(' 35202-1234567-9 '), true);
  for (const bad of ['42101-123456-1', '42101-1234567', '421011234567-1', '82101-1234567-1', '42101 1234567 1', '']) {
    assert.equal(isCNIC(bad), false, bad);
  }
});

test('formatCNIC formats as the user types', () => {
  assert.equal(formatCNIC('4210112345671'), '42101-1234567-1');
  assert.equal(formatCNIC('42101123'), '42101-123');
  assert.equal(formatCNIC('421'), '421');
  assert.equal(formatCNIC('42101-1234567-1999'), '42101-1234567-1');
  assert.equal(formatCNIC(''), '');
});

test('isPakistaniMobile and toE164PK', () => {
  for (const ok of ['03001234567', '0300-1234567', '+92 300 1234567', '923001234567', '00923001234567', '(0345) 123-4567']) {
    assert.equal(isPakistaniMobile(ok), true, ok);
    assert.match(toE164PK(ok), /^\+923\d{9}$/);
  }
  for (const bad of ['021-34567890', '0300123456', '+923001234567890', '04001234567', 'abc']) {
    assert.equal(isPakistaniMobile(bad), false, bad);
    assert.equal(toE164PK(bad), null);
  }
  assert.equal(toE164PK('0300-1234567'), '+923001234567');
});

test('isPakistanIBAN checks format and mod-97', () => {
  assert.equal(isPakistanIBAN('PK36SCBL0000001123456702'), true);
  assert.equal(isPakistanIBAN('pk36 scbl 0000 0011 2345 6702'), true);
  assert.equal(isPakistanIBAN('PK37SCBL0000001123456702'), false);
  assert.equal(isPakistanIBAN('PK36SCBL000000112345670'), false);
  assert.equal(isPakistanIBAN('GB82WEST12345698765432'), false);
});

test('isLuhnValid', () => {
  assert.equal(isLuhnValid('4111 1111 1111 1111'), true);
  assert.equal(isLuhnValid('5555-5555-5555-4444'), true);
  assert.equal(isLuhnValid('4111 1111 1111 1112'), false);
  assert.equal(isLuhnValid('abcd'), false);
});

test('postal code, hex colour and JSON', () => {
  assert.equal(isPakistanPostalCode('74200'), true);
  assert.equal(isPakistanPostalCode('7420'), false);
  assert.equal(isPakistanPostalCode('04200'), false);
  for (const ok of ['#fff', '#01411C', '#0000', '#01411Cff']) assert.equal(isHexColor(ok), true, ok);
  for (const bad of ['#12345', 'fff', '#ggg']) assert.equal(isHexColor(bad), false, bad);
  assert.equal(isJSON('{"ok":true}'), true);
  assert.equal(isJSON("{'ok':true}"), false);
  assert.equal(isJSON(null), false);
});

test('validate collects messages per field', () => {
  const required = (v) => (v ? true : 'This field is required');
  const mobile = (v) => isPakistaniMobile(v ?? '') || 'Enter a valid mobile number';
  const match = (v, all) => v === all.password || 'Passwords do not match';
  const result = validate({ name: '', phone: '0300', password: 'a', confirm: 'b' }, {
    name: [required], phone: [required, mobile], confirm: [match],
  });
  assert.deepEqual(result, {
    valid: false,
    errors: { name: ['This field is required'], phone: ['Enter a valid mobile number'], confirm: ['Passwords do not match'] },
  });
  assert.deepEqual(validate({ name: 'Ali' }, { name: [required] }), { valid: true, errors: {} });
});
