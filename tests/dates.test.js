import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, addMonths, diffInDays, startOfDay, isSameDay, daysInMonth,
  toISODate, isoWeek, ageOn, formatDuration, isValidDate,
} from '../src/dates.js';

test('addDays crosses months and years and does not change the input', () => {
  const start = new Date(2026, 11, 30);
  assert.equal(toISODate(addDays(start, 3)), '2027-01-02');
  assert.equal(toISODate(addDays(start, -30)), '2026-11-30');
  assert.equal(toISODate(start), '2026-12-30');
});

test('addMonths clamps to the end of shorter months', () => {
  assert.equal(toISODate(addMonths(new Date(2026, 0, 31), 1)), '2026-02-28');
  assert.equal(toISODate(addMonths(new Date(2028, 0, 31), 1)), '2028-02-29');
  assert.equal(toISODate(addMonths(new Date(2026, 10, 15), 3)), '2027-02-15');
  assert.equal(toISODate(addMonths(new Date(2026, 2, 31), -1)), '2026-02-28');
});

test('diffInDays ignores time of day', () => {
  assert.equal(diffInDays(new Date(2026, 11, 16, 23), new Date(2026, 11, 25, 1)), 9);
  assert.equal(diffInDays(new Date(2026, 11, 25), new Date(2026, 11, 16)), -9);
  assert.equal(diffInDays(new Date(2026, 0, 1), new Date(2027, 0, 1)), 365);
});

test('startOfDay and isSameDay', () => {
  const d = startOfDay(new Date(2026, 11, 16, 15, 30, 20, 5));
  assert.deepEqual([d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()], [0, 0, 0, 0]);
  assert.equal(isSameDay(new Date(2026, 11, 16, 1), new Date(2026, 11, 16, 23)), true);
  assert.equal(isSameDay(new Date(2026, 11, 16), new Date(2025, 11, 16)), false);
});

test('daysInMonth uses 1-based months and leap years', () => {
  assert.equal(daysInMonth(2028, 2), 29);
  assert.equal(daysInMonth(2026, 2), 28);
  assert.equal(daysInMonth(2100, 2), 28);
  assert.equal(daysInMonth(2026, 4), 30);
  assert.equal(daysInMonth(2026, 12), 31);
});

test('toISODate pads and uses local time', () => {
  assert.equal(toISODate(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
  assert.equal(toISODate(new Date(2026, 11, 16, 23, 59)), '2026-12-16');
});

test('isoWeek follows ISO 8601', () => {
  assert.equal(isoWeek(new Date(2026, 11, 16)), 51);
  assert.equal(isoWeek(new Date(2027, 0, 1)), 53);
  assert.equal(isoWeek(new Date(2027, 0, 4)), 1);
  assert.equal(isoWeek(new Date(2024, 11, 30)), 1);
});

test('ageOn counts full years', () => {
  assert.equal(ageOn(new Date(2000, 11, 17), new Date(2026, 11, 16)), 25);
  assert.equal(ageOn(new Date(2000, 11, 16), new Date(2026, 11, 16)), 26);
  assert.equal(ageOn(new Date(2000, 1, 29), new Date(2026, 1, 28)), 25);
});

test('formatDuration', () => {
  assert.equal(formatDuration(3903000), '1h 5m 3s');
  assert.equal(formatDuration(90061000), '1d 1h 1m 1s');
  assert.equal(formatDuration(450), '0s');
  assert.equal(formatDuration(-60000), '-1m');
});

test('isValidDate rejects impossible dates', () => {
  assert.equal(isValidDate('2026-02-28'), true);
  assert.equal(isValidDate('2028-02-29'), true);
  assert.equal(isValidDate('2026-02-30'), false);
  assert.equal(isValidDate('2026-13-01'), false);
  assert.equal(isValidDate('16/12/2026'), false);
  assert.equal(isValidDate(new Date('nope')), false);
  assert.equal(isValidDate(new Date()), true);
});
